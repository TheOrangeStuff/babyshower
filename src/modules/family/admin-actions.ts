"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { bool, str } from "@/lib/forms";
import { siteUrl } from "@/lib/env";
import { requireAdmin } from "@/lib/session";
import { sendEmail } from "../email/send";
import { saveImageUpload } from "../media/service";
import { getFamilyProfile } from "../site/settings";

export async function addFamilyMemberAction(fd: FormData) {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin/family?error=email");
  await db.familyMember.upsert({ where: { email }, update: { name: str(fd, "name") || undefined }, create: { email, name: str(fd, "name") || null } });
  redirect("/admin/family?saved=1");
}

export async function removeFamilyMemberAction(fd: FormData) {
  await requireAdmin();
  await db.familyMember.delete({ where: { id: str(fd, "id") } });
  redirect("/admin/family?saved=1");
}

export async function createAnnouncementAction(fd: FormData) {
  await requireAdmin();
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!title || !body) redirect("/admin/family?error=announcement");
  const mediaIds: string[] = [];
  try {
    for (const file of fd.getAll("photos")) {
      const id = await saveImageUpload(file, true);
      if (id) mediaIds.push(id);
    }
  } catch (e) {
    redirect(`/admin/family?error=${encodeURIComponent((e as Error).message)}`);
  }
  await db.announcement.create({
    data: { title, body, photos: { create: mediaIds.map((mediaId, i) => ({ mediaId, sortOrder: i })) } },
  });
  redirect("/admin/family?saved=1");
}

/** Publishing is manual. Optionally emails confirmed subscribers a link (never the private content itself). */
export async function publishAnnouncementAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const publish = bool(fd, "publish");
  const a = await db.announcement.update({ where: { id }, data: { publishedAt: publish ? new Date() : null } });
  if (publish && bool(fd, "notify")) {
    const [subs, family] = await Promise.all([
      db.subscriber.findMany({ where: { status: "CONFIRMED", familyUpdates: true }, select: { email: true } }),
      getFamilyProfile(),
    ]);
    for (const s of subs) {
      await sendEmail({
        to: s.email,
        subject: `News from ${family.parentsNames}`,
        preheader: a.title,
        blocks: [
          { type: "heading", text: a.title },
          { type: "paragraph", text: `${family.parentsNames} shared a new update in the family album.` },
          { type: "button", label: "Open the family album", href: siteUrl("/family") },
          { type: "note", text: "The album is private. If you're not on the family list yet, ask the family to add you." },
        ],
      });
    }
  }
  revalidatePath("/family");
  redirect("/admin/family?saved=1");
}

export async function deleteAnnouncementAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const photos = await db.announcementPhoto.findMany({ where: { announcementId: id }, select: { mediaId: true } });
  await db.announcement.delete({ where: { id } });
  await db.media.deleteMany({ where: { id: { in: photos.map((p) => p.mediaId) } } });
  revalidatePath("/family");
  redirect("/admin/family?saved=1");
}

import "server-only";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/env";
import { hashToken, newToken } from "@/lib/tokens";
import { sendEmail } from "../email/send";
import { getFamilyProfile } from "../site/settings";

const LOGIN_TTL_MS = 30 * 60 * 1000;

/** Emails a one-time sign-in link to approved family members. Silent for everyone else. */
export async function requestFamilyLogin(email: string) {
  const member = await db.familyMember.findUnique({ where: { email } });
  if (!member) return;
  const token = newToken();
  await db.familyLoginToken.create({ data: { tokenHash: token.hash, memberId: member.id, expiresAt: new Date(Date.now() + LOGIN_TTL_MS) } });
  const family = await getFamilyProfile();
  await sendEmail({
    to: email,
    subject: "Your sign-in link",
    preheader: "Sign in to see private family updates.",
    blocks: [
      { type: "heading", text: "Welcome back" },
      { type: "paragraph", text: `Use this link to see private announcements and photos from ${family.parentsNames}. It works once and expires in 30 minutes.` },
      { type: "button", label: "Sign in", href: siteUrl(`/family/verify/${token.raw}`) },
      { type: "note", text: "If you didn't ask to sign in, you can ignore this email." },
    ],
  });
}

/** Consumes a sign-in token. Returns the member id when valid. */
export async function consumeFamilyLogin(raw: string) {
  const row = await db.familyLoginToken.findUnique({ where: { tokenHash: hashToken(raw) } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;
  const { count } = await db.familyLoginToken.updateMany({ where: { tokenHash: row.tokenHash, usedAt: null }, data: { usedAt: new Date() } });
  return count === 1 ? row.memberId : null;
}

export async function listPublishedAnnouncements() {
  return db.announcement.findMany({
    where: { publishedAt: { not: null } },
    orderBy: { publishedAt: "desc" },
    include: { photos: { orderBy: { sortOrder: "asc" }, select: { mediaId: true } } },
  });
}

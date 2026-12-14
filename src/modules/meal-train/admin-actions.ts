"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { bool, str } from "@/lib/forms";
import { siteUrl } from "@/lib/env";
import { requireAdmin } from "@/lib/session";
import { sendEmail } from "../email/send";
import { getFamilyProfile } from "../site/settings";

/** Opening the meal train is always a manual admin step. */
export async function setMealTrainActiveAction(fd: FormData) {
  await requireAdmin();
  const active = bool(fd, "active");
  await db.siteSettings.upsert({ where: { id: 1 }, update: { mealTrainActive: active }, create: { id: 1, mealTrainActive: active } });
  revalidatePath("/", "layout");
  redirect("/admin/meal-train?saved=1");
}

export async function saveMealTrainSettingsAction(fd: FormData) {
  await requireAdmin();
  const data = {
    intro: str(fd, "intro") || "Pick a date below to bring dinner.",
    dietaryNotes: str(fd, "dietaryNotes") || null,
    deliveryInstructions: str(fd, "deliveryInstructions") || null,
  };
  await db.mealTrainSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  revalidatePath("/meal-train");
  redirect("/admin/meal-train?saved=1");
}

/** Adds one slot per day from start to end (inclusive), skipping days that already exist. */
export async function addMealSlotsAction(fd: FormData) {
  await requireAdmin();
  const start = str(fd, "start");
  const end = str(fd, "end") || start;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) redirect("/admin/meal-train?error=dates");
  const note = str(fd, "note") || null;
  const days: Date[] = [];
  for (let d = new Date(`${start}T00:00:00Z`); d <= new Date(`${end}T00:00:00Z`) && days.length < 120; d = new Date(d.getTime() + 86400000)) {
    days.push(d);
  }
  await db.mealSlot.createMany({ data: days.map((date) => ({ date, note })), skipDuplicates: true });
  revalidatePath("/meal-train");
  redirect("/admin/meal-train?saved=1");
}

export async function deleteMealSlotAction(fd: FormData) {
  await requireAdmin();
  await db.mealSlot.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/meal-train");
  redirect("/admin/meal-train?saved=1");
}

/** Emails everyone who registered interest, and confirmed meal-train subscribers, that dates are open. */
export async function notifyMealTrainOpenAction() {
  await requireAdmin();
  const [interest, subs, family] = await Promise.all([
    db.mealTrainInterest.findMany({ select: { email: true, name: true } }),
    db.subscriber.findMany({ where: { status: "CONFIRMED", mealTrainUpdates: true }, select: { email: true, name: true } }),
    getFamilyProfile(),
  ]);
  const recipients = new Map<string, string | null>();
  for (const r of [...interest, ...subs]) recipients.set(r.email, r.name ?? recipients.get(r.email) ?? null);
  for (const [email, name] of recipients) {
    await sendEmail({
      to: email,
      subject: "The meal train is open",
      preheader: "Choose a date to bring a meal.",
      blocks: [
        { type: "heading", text: name ? `Hi ${name.split(" ")[0]},` : "Hello!" },
        { type: "paragraph", text: `Delivery dates for ${family.parentsNames}'s meal train are now open. Thank you for offering to help!` },
        { type: "button", label: "Choose a date", href: siteUrl("/meal-train") },
      ],
    });
  }
  redirect(`/admin/meal-train?notified=${recipients.size}`);
}

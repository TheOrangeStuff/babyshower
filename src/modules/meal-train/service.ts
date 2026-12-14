import "server-only";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/env";
import { hashToken, newToken } from "@/lib/tokens";
import { formatDate } from "../event/readiness";
import { sendEmail } from "../email/send";
import { getFamilyProfile, getMealTrainSettings, getSiteSettings } from "../site/settings";

export async function registerInterest(input: { name: string; email: string; phone?: string; note?: string }) {
  const data = { name: input.name, phone: input.phone || null, note: input.note || null };
  await db.mealTrainInterest.upsert({ where: { email: input.email }, update: data, create: { email: input.email, ...data } });
  const family = await getFamilyProfile();
  await sendEmail({
    to: input.email,
    subject: "Thank you for offering to help",
    preheader: "We'll email you when the meal train opens.",
    blocks: [
      { type: "heading", text: `Thank you, ${input.name.split(" ")[0]}` },
      { type: "paragraph", text: `You're on the list to help ${family.parentsNames} with meals after the baby arrives. We'll email you as soon as delivery dates open.` },
    ],
  });
}

function todayUtc() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Upcoming slots for the public page. Volunteer details are never included. */
export async function listUpcomingSlots() {
  const slots = await db.mealSlot.findMany({
    where: { date: { gte: todayUtc() } },
    orderBy: { date: "asc" },
    select: { id: true, date: true, note: true, reservation: { select: { id: true } } },
  });
  return slots.map((s) => ({ id: s.id, date: s.date, note: s.note, taken: s.reservation !== null }));
}

export type ReserveResult = { ok: true; date: Date; manageToken: string } | { ok: false; message: string };

export async function reserveSlot(input: { slotId: string; name: string; email: string; phone?: string; mealNote?: string }): Promise<ReserveResult> {
  const site = await getSiteSettings();
  if (!site.mealTrainActive) return { ok: false, message: "The meal train isn't open yet." };
  const slot = await db.mealSlot.findUnique({ where: { id: input.slotId } });
  if (!slot || slot.date < todayUtc()) return { ok: false, message: "That date is no longer available." };

  const token = newToken();
  try {
    await db.mealReservation.create({
      data: {
        slotId: slot.id,
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        mealNote: input.mealNote || null,
        manageTokenHash: token.hash,
      },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { ok: false, message: "Someone just claimed that date. Please choose another." };
    throw e;
  }
  await sendReservationEmail(input.email, input.name, slot.date, token.raw);
  return { ok: true, date: slot.date, manageToken: token.raw };
}

async function sendReservationEmail(email: string, name: string, date: Date, manageRaw: string) {
  const [settings, family] = await Promise.all([getMealTrainSettings(), getFamilyProfile()]);
  await sendEmail({
    to: email,
    subject: `You're bringing a meal on ${formatDate(date, { month: "long", day: "numeric" })}`,
    preheader: "Thank you for signing up for the meal train.",
    blocks: [
      { type: "heading", text: `Thank you, ${name.split(" ")[0]}!` },
      { type: "paragraph", text: `You're signed up to bring a meal to ${family.parentsNames}.` },
      { type: "details", rows: [["Date", formatDate(date)], ...(settings.dietaryNotes ? ([["Dietary notes", settings.dietaryNotes]] as [string, string][]) : [])] },
      { type: "paragraph", text: "Delivery details, and the option to cancel, are on your private page:" },
      { type: "button", label: "View delivery details", href: siteUrl(`/meal-train/manage/${manageRaw}`) },
      { type: "note", text: "Keep this link private. It shows the family's delivery details." },
    ],
  });
}

export async function findReservationByToken(raw: string) {
  return db.mealReservation.findUnique({ where: { manageTokenHash: hashToken(raw) }, include: { slot: true } });
}

export async function cancelReservationByToken(raw: string) {
  const r = await findReservationByToken(raw);
  if (!r) return false;
  await db.mealReservation.delete({ where: { id: r.id } });
  return true;
}

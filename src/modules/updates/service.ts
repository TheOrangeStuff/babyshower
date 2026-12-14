import "server-only";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/env";
import { hashToken, newToken } from "@/lib/tokens";
import { sendEmail } from "../email/send";
import { getFamilyProfile } from "../site/settings";

type Prefs = { familyUpdates: boolean; mealTrainUpdates: boolean };

function describe(p: Prefs) {
  return [p.familyUpdates && "family updates", p.mealTrainUpdates && "meal train news"].filter(Boolean).join(" and ");
}

/**
 * Double opt-in subscription. A new or lapsed address gets a confirmation email.
 * An address that is already confirmed is never changed by a third party: it
 * receives a link to manage its own preferences instead.
 */
export async function requestSubscription(input: { email: string; name?: string | null } & Prefs, source: string) {
  const family = await getFamilyProfile();
  const existing = await db.subscriber.findUnique({ where: { email: input.email } });

  if (existing?.status === "CONFIRMED") {
    const alreadyCovered =
      (!input.familyUpdates || existing.familyUpdates) && (!input.mealTrainUpdates || existing.mealTrainUpdates);
    if (alreadyCovered) return;
    const manage = newToken();
    await db.subscriber.update({ where: { id: existing.id }, data: { manageTokenHash: manage.hash } });
    await sendEmail({
      to: input.email,
      subject: "Update your email preferences",
      preheader: "You're already subscribed. Adjust what you receive here.",
      blocks: [
        { type: "heading", text: "You're already on the list" },
        { type: "paragraph", text: `Someone (hopefully you) asked to receive ${describe(input)} from ${family.parentsNames}. You can choose exactly what you receive here.` },
        { type: "button", label: "Manage preferences", href: siteUrl(`/updates/manage/${manage.raw}`) },
      ],
    });
    return;
  }

  const confirm = newToken();
  const manage = newToken();
  const data = {
    name: input.name || existing?.name || null,
    familyUpdates: input.familyUpdates,
    mealTrainUpdates: input.mealTrainUpdates,
    status: "PENDING" as const,
    confirmTokenHash: confirm.hash,
    manageTokenHash: manage.hash,
    consentedAt: new Date(),
    source,
  };
  if (existing) await db.subscriber.update({ where: { id: existing.id }, data });
  else await db.subscriber.create({ data: { email: input.email, ...data } });

  await sendEmail({
    to: input.email,
    subject: "Please confirm your subscription",
    preheader: `Confirm to receive ${describe(input)}.`,
    blocks: [
      { type: "heading", text: "One more step" },
      { type: "paragraph", text: `Please confirm that you'd like to receive ${describe(input)} from ${family.parentsNames}.` },
      { type: "button", label: "Confirm subscription", href: siteUrl(`/updates/confirm/${confirm.raw}`) },
      { type: "note", text: "If you didn't ask for this, ignore this email and you won't hear from us." },
    ],
  });
}

export async function findByConfirmToken(raw: string) {
  return db.subscriber.findUnique({ where: { confirmTokenHash: hashToken(raw) } });
}

export async function confirmSubscription(raw: string) {
  const sub = await findByConfirmToken(raw);
  if (!sub) return null;
  const manage = newToken();
  const updated = await db.subscriber.update({
    where: { id: sub.id },
    data: { status: "CONFIRMED", confirmedAt: new Date(), confirmTokenHash: null, manageTokenHash: manage.hash },
  });
  return { subscriber: updated, manageToken: manage.raw };
}

export async function findByManageToken(raw: string) {
  return db.subscriber.findUnique({ where: { manageTokenHash: hashToken(raw) } });
}

export async function updatePreferences(raw: string, prefs: Prefs | "unsubscribe") {
  const sub = await findByManageToken(raw);
  if (!sub) return null;
  if (prefs === "unsubscribe" || (!prefs.familyUpdates && !prefs.mealTrainUpdates)) {
    return db.subscriber.update({ where: { id: sub.id }, data: { status: "UNSUBSCRIBED", familyUpdates: false, mealTrainUpdates: false } });
  }
  return db.subscriber.update({ where: { id: sub.id }, data: { ...prefs, status: sub.status === "UNSUBSCRIBED" ? "CONFIRMED" : sub.status } });
}

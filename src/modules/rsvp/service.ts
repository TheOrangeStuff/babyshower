import "server-only";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/env";
import { hashToken, newToken } from "@/lib/tokens";
import { directionsHref, formatDate, rsvpDeadlinePassed } from "../event/readiness";
import { sendEmail } from "../email/send";
import { getEventSettings, getFamilyProfile, getHomepageConfig, getSiteSettings } from "../site/settings";
import { requestSubscription } from "../updates/service";
import type { RsvpInput } from "./validation";

/** RSVPs are accepted only in mode A, with the RSVP module visible, before the deadline. */
export async function rsvpAvailability(): Promise<{ open: true } | { open: false; reason: string }> {
  const site = await getSiteSettings();
  if (site.activeMode !== "BEFORE_SHOWER") return { open: false, reason: "RSVPs for the shower are closed." };
  const config = await getHomepageConfig(site.activeMode);
  if (!config.showRsvp) return { open: false, reason: "RSVPs are not open right now." };
  const event = await getEventSettings();
  if (rsvpDeadlinePassed(event.rsvpDeadline, event.timezone)) {
    return { open: false, reason: "The RSVP deadline has passed. Please contact the hosts directly." };
  }
  return { open: true };
}

async function sendRsvpEmail(rsvp: { name: string; email: string; attendance: string; partySize: number }, manageRaw: string, updated = false) {
  const [event, family] = await Promise.all([getEventSettings(), getFamilyProfile()]);
  const attending = rsvp.attendance === "ATTENDING";
  const rows: [string, string][] = [["Your reply", attending ? `Attending · party of ${rsvp.partySize}` : "Unable to attend"]];
  if (attending) {
    if (event.eventDate) rows.push(["Date", formatDate(event.eventDate)]);
    if (event.timeText) rows.push(["Time", event.timeText]);
    if (event.locationName || event.locationAddress)
      rows.push(["Where", [event.locationName, event.locationAddress].filter(Boolean).join(", ")]);
  }
  const directions = directionsHref(event.locationAddress, event.directionsUrl);
  const first = rsvp.name.split(" ")[0];
  await sendEmail({
    to: rsvp.email,
    subject: updated ? "Your RSVP has been updated" : attending ? "We can't wait to see you!" : "Thank you for letting us know",
    preheader: attending ? "Your RSVP for Bottle Service is confirmed." : "Your RSVP has been received.",
    blocks: [
      { type: "heading", text: attending ? `See you there, ${first}!` : `Thank you, ${first}` },
      {
        type: "paragraph",
        text: attending
          ? `Your RSVP to the shower for ${family.parentsNames} is confirmed.`
          : `We'll miss you at the shower for ${family.parentsNames}, and we're grateful you're thinking of us.`,
      },
      { type: "details", rows },
      ...(attending && directions ? [{ type: "button" as const, label: "Get directions", href: directions }] : []),
      { type: "paragraph", text: "Need to change your reply? Use your private link:" },
      { type: "button", label: "Manage my RSVP", href: siteUrl(`/rsvp/manage/${manageRaw}`) },
      { type: "note", text: "Keep this link private. Anyone with it can change your RSVP." },
    ],
  });
}

export async function submitRsvp(input: RsvpInput) {
  const token = newToken();
  const rsvp = await db.rsvp.create({
    data: {
      name: input.name,
      email: input.email,
      attendance: input.attendance,
      partySize: input.partySize,
      message: input.message,
      manageTokenHash: token.hash,
    },
  });
  if (input.familyUpdates || input.mealTrainUpdates) {
    await requestSubscription(
      { email: input.email, name: input.name, familyUpdates: input.familyUpdates, mealTrainUpdates: input.mealTrainUpdates },
      "rsvp",
    );
  }
  await sendRsvpEmail(rsvp, token.raw);
  return { rsvp, manageToken: token.raw };
}

export async function findRsvpByToken(raw: string) {
  return db.rsvp.findUnique({ where: { manageTokenHash: hashToken(raw) } });
}

export async function updateRsvpByToken(
  raw: string,
  input: Pick<RsvpInput, "name" | "attendance" | "partySize" | "message">,
) {
  const existing = await findRsvpByToken(raw);
  if (!existing) return null;
  const rsvp = await db.rsvp.update({
    where: { id: existing.id },
    data: { name: input.name, attendance: input.attendance, partySize: input.partySize, message: input.message },
  });
  await sendRsvpEmail(rsvp, raw, true);
  return rsvp;
}

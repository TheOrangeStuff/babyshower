"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { bool, str } from "@/lib/forms";
import { requireAdmin } from "@/lib/session";
import { themes } from "@/themes";
import { missingEventFields } from "./readiness";

function dateOrNull(v: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
}

export async function saveEventAction(fd: FormData) {
  await requireAdmin();
  const directionsUrl = str(fd, "directionsUrl");
  const data = {
    eventDate: dateOrNull(str(fd, "eventDate")),
    timeText: str(fd, "timeText") || null,
    locationName: str(fd, "locationName") || null,
    locationAddress: str(fd, "locationAddress") || null,
    directionsUrl: /^https?:\/\//.test(directionsUrl) ? directionsUrl : null,
    rsvpDeadline: dateOrNull(str(fd, "rsvpDeadline")),
    timezone: str(fd, "timezone") || "America/Chicago",
  };
  const wantsConfirmed = bool(fd, "confirmed");
  // Details can only be marked confirmed when nothing required is missing.
  const confirmed = wantsConfirmed && missingEventFields(data).length === 0;
  await db.eventSettings.upsert({ where: { id: 1 }, update: { ...data, confirmed }, create: { id: 1, ...data, confirmed } });
  revalidatePath("/", "layout");
  redirect(`/admin/event?saved=1${wantsConfirmed && !confirmed ? "&error=incomplete" : ""}`);
}

export async function saveFamilyProfileAction(fd: FormData) {
  await requireAdmin();
  const data = { parentsNames: str(fd, "parentsNames") || "Christine & Kenneth Mitchell", babyName: str(fd, "babyName") || null };
  await db.familyProfile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  const themeId = str(fd, "themeId");
  if (themes[themeId]) await db.siteSettings.upsert({ where: { id: 1 }, update: { themeId }, create: { id: 1, themeId } });
  revalidatePath("/", "layout");
  redirect("/admin/event?saved=1");
}

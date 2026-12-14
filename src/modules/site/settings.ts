import "server-only";
import { db } from "@/lib/db";
import type { LifecycleMode } from "@/generated/prisma/enums";
import { MODE_DEFAULTS } from "../homepage/defaults";

export async function getSiteSettings() {
  return db.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

export async function getEventSettings() {
  return db.eventSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

export async function getFamilyProfile() {
  return db.familyProfile.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

export async function getMealTrainSettings() {
  return db.mealTrainSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

export async function getHomepageConfig(mode: LifecycleMode) {
  return db.homepageModeConfig.upsert({
    where: { mode },
    update: {},
    create: { mode, ...MODE_DEFAULTS[mode] },
  });
}

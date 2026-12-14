"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { bool, str } from "@/lib/forms";
import { requireAdmin } from "@/lib/session";
import { CtaTarget, LifecycleMode } from "@/generated/prisma/enums";
import { saveImageUpload } from "../media/service";
import { MODE_DEFAULTS } from "./defaults";

function parseMode(v: string): LifecycleMode {
  if (!(v in LifecycleMode)) throw new Error("Unknown mode");
  return v as LifecycleMode;
}

/** Lifecycle transitions only ever happen here, by an administrator. */
export async function setActiveModeAction(fd: FormData) {
  await requireAdmin();
  const mode = parseMode(str(fd, "mode"));
  await db.siteSettings.upsert({ where: { id: 1 }, update: { activeMode: mode }, create: { id: 1, activeMode: mode } });
  revalidatePath("/", "layout");
  redirect(`/admin/homepage?mode=${mode}&saved=mode`);
}

export async function saveHomepageConfigAction(fd: FormData) {
  await requireAdmin();
  const mode = parseMode(str(fd, "mode"));
  const ctaTargetRaw = str(fd, "ctaTarget");
  if (!(ctaTargetRaw in CtaTarget)) throw new Error("Unknown CTA target");
  const ctaTarget = ctaTargetRaw as CtaTarget;
  const ctaUrl = str(fd, "ctaUrl") || null;
  if (ctaTarget === "CUSTOM" && !(ctaUrl && /^(https?:\/\/|\/)/.test(ctaUrl))) {
    redirect(`/admin/homepage?mode=${mode}&error=cta`);
  }

  let featuredImageId: string | null | undefined;
  try {
    featuredImageId = await saveImageUpload(fd.get("featuredImage"), false);
  } catch (e) {
    redirect(`/admin/homepage?mode=${mode}&error=${encodeURIComponent((e as Error).message)}`);
  }
  if (featuredImageId === null) featuredImageId = bool(fd, "removeImage") ? null : undefined;

  const data = {
    eyebrow: str(fd, "eyebrow"),
    heading: str(fd, "heading") || MODE_DEFAULTS[mode].heading,
    showHonorees: bool(fd, "showHonorees"),
    message: str(fd, "message"),
    ctaLabel: str(fd, "ctaLabel") || MODE_DEFAULTS[mode].ctaLabel,
    ctaTarget,
    ctaUrl,
    showEventDetails: bool(fd, "showEventDetails"),
    showRsvp: bool(fd, "showRsvp"),
    showRegistry: bool(fd, "showRegistry"),
    showMealTrain: bool(fd, "showMealTrain"),
    showUpdates: bool(fd, "showUpdates"),
    showFamilyLink: bool(fd, "showFamilyLink"),
    ...(featuredImageId !== undefined ? { featuredImageId } : {}),
  };
  await db.homepageModeConfig.upsert({ where: { mode }, update: data, create: { mode, ...MODE_DEFAULTS[mode], ...data } });
  revalidatePath("/", "layout");
  redirect(`/admin/homepage?mode=${mode}&saved=config`);
}

export async function resetHomepageConfigAction(fd: FormData) {
  await requireAdmin();
  const mode = parseMode(str(fd, "mode"));
  await db.homepageModeConfig.upsert({
    where: { mode },
    update: { ...MODE_DEFAULTS[mode], featuredImageId: null },
    create: { mode, ...MODE_DEFAULTS[mode] },
  });
  revalidatePath("/", "layout");
  redirect(`/admin/homepage?mode=${mode}&saved=reset`);
}

import type { CtaTarget, LifecycleMode } from "@/generated/prisma/enums";

export const MODES: { value: LifecycleMode; label: string; description: string }[] = [
  { value: "BEFORE_SHOWER", label: "A · Before the shower", description: "Invitation, event details and RSVP." },
  { value: "AFTER_SHOWER", label: "B · After the shower", description: "Thank-you message, RSVPs closed, meal train first." },
  { value: "AFTER_ARRIVAL", label: "C · After baby's arrival", description: "Welcome announcement, active meal train, family area." },
];

export const CTA_TARGETS: { value: CtaTarget; label: string; href: string | null }[] = [
  { value: "RSVP", label: "Open the RSVP form", href: "#rsvp" },
  { value: "MEAL_TRAIN", label: "Meal train", href: "/meal-train" },
  { value: "REGISTRY", label: "Gift registry", href: "/registry" },
  { value: "UPDATES", label: "Family updates signup", href: "#updates" },
  { value: "FAMILY", label: "Private family area", href: "/family" },
  { value: "CUSTOM", label: "Custom link", href: null },
];

export type HomepageModeDefaults = {
  eyebrow: string;
  heading: string;
  showHonorees: boolean;
  message: string;
  ctaLabel: string;
  ctaTarget: CtaTarget;
  ctaUrl: string | null;
  showEventDetails: boolean;
  showRsvp: boolean;
  showRegistry: boolean;
  showMealTrain: boolean;
  showUpdates: boolean;
  showFamilyLink: boolean;
};

export const MODE_DEFAULTS: Record<LifecycleMode, HomepageModeDefaults> = {
  BEFORE_SHOWER: {
    eyebrow: "You're invited to",
    heading: "Bottle Service",
    showHonorees: true,
    message: "A shower for their baby girl",
    ctaLabel: "RSVP",
    ctaTarget: "RSVP",
    ctaUrl: null,
    showEventDetails: true,
    showRsvp: true,
    showRegistry: true,
    showMealTrain: true,
    showUpdates: true,
    showFamilyLink: false,
  },
  AFTER_SHOWER: {
    eyebrow: "With love and gratitude",
    heading: "Thank you",
    showHonorees: false,
    message:
      "Thank you for celebrating with us and for every kind word and little gift. We can't wait for you to meet her. If you'd like to help once she arrives, the meal train is open for sign-ups.",
    ctaLabel: "Join the meal train",
    ctaTarget: "MEAL_TRAIN",
    ctaUrl: null,
    showEventDetails: false,
    showRsvp: false,
    showRegistry: true,
    showMealTrain: true,
    showUpdates: true,
    showFamilyLink: false,
  },
  AFTER_ARRIVAL: {
    eyebrow: "Welcome to the world",
    heading: "She's here",
    showHonorees: false,
    message: "Our baby girl has arrived. Thank you for all your love. A meal would mean the world to us in these first weeks.",
    ctaLabel: "Bring a meal",
    ctaTarget: "MEAL_TRAIN",
    ctaUrl: null,
    showEventDetails: false,
    showRsvp: false,
    showRegistry: false,
    showMealTrain: true,
    showUpdates: true,
    showFamilyLink: true,
  },
};

export function ctaHref(target: CtaTarget, customUrl: string | null | undefined): string {
  if (target === "CUSTOM") return customUrl || "#";
  return CTA_TARGETS.find((t) => t.value === target)?.href ?? "#";
}

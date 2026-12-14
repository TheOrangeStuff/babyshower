"use server";

import { bool, fieldErrors, isBot, str, type FormState } from "@/lib/forms";
import { getHomepageConfig, getSiteSettings } from "../site/settings";
import { confirmSubscription, requestSubscription, updatePreferences } from "./service";
import { subscribeSchema } from "./validation";

export async function subscribeAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const site = await getSiteSettings();
  if (!(await getHomepageConfig(site.activeMode)).showUpdates) return { status: "error", message: "Subscriptions are closed right now." };
  const parsed = subscribeSchema.safeParse({
    email: str(fd, "email"),
    name: str(fd, "name") || undefined,
    familyUpdates: bool(fd, "familyUpdates"),
    mealTrainUpdates: bool(fd, "mealTrainUpdates"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };
  const done: FormState = { status: "success", message: "Almost done! Check your inbox for a link to confirm your subscription." };
  if (isBot(fd)) return done;
  try {
    await requestSubscription(parsed.data, "homepage");
    return done;
  } catch (e) {
    console.error("[updates] subscribe failed", e);
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}

export async function confirmSubscriptionAction(token: string, _prev: FormState<{ manageUrl: string }>): Promise<FormState<{ manageUrl: string }>> {
  const result = await confirmSubscription(token);
  if (!result) return { status: "error", message: "This confirmation link has already been used or is no longer valid." };
  return { status: "success", message: "You're subscribed. Thank you!", data: { manageUrl: `/updates/manage/${result.manageToken}` } };
}

export async function updatePreferencesAction(token: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const unsubscribe = str(fd, "intent") === "unsubscribe";
  const result = await updatePreferences(
    token,
    unsubscribe ? "unsubscribe" : { familyUpdates: bool(fd, "familyUpdates"), mealTrainUpdates: bool(fd, "mealTrainUpdates") },
  );
  if (!result) return { status: "error", message: "This link is no longer valid." };
  return {
    status: "success",
    message: result.status === "UNSUBSCRIBED" ? "You've been unsubscribed. You won't receive any more emails." : "Your preferences have been saved.",
  };
}

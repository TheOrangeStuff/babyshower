"use server";

import { bool, fieldErrors, isBot, str, type FormState } from "@/lib/forms";
import { rsvpAvailability, submitRsvp, updateRsvpByToken } from "./service";
import { rsvpSchema } from "./validation";

export type RsvpResult = { name: string; attending: boolean; partySize: number; manageUrl: string };

function parse(fd: FormData) {
  return rsvpSchema.safeParse({
    name: str(fd, "name"),
    email: str(fd, "email") || "unchanged@example.com",
    attendance: str(fd, "attendance") || undefined,
    partySize: str(fd, "partySize") || "0",
    message: str(fd, "message"),
    familyUpdates: bool(fd, "familyUpdates"),
    mealTrainUpdates: bool(fd, "mealTrainUpdates"),
  });
}

export async function submitRsvpAction(_prev: FormState<RsvpResult>, fd: FormData): Promise<FormState<RsvpResult>> {
  const availability = await rsvpAvailability();
  if (!availability.open) return { status: "error", message: availability.reason };
  if (!str(fd, "email")) {
    const rest = parse(fd);
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: { ...(rest.success ? {} : fieldErrors(rest.error)), email: "Please enter your email address." },
    };
  }
  const parsed = parse(fd);
  if (!parsed.success) return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  if (isBot(fd)) return { status: "success", data: { name: parsed.data.name, attending: false, partySize: 0, manageUrl: "/" } };

  try {
    const { rsvp, manageToken } = await submitRsvp(parsed.data);
    return {
      status: "success",
      data: { name: rsvp.name, attending: rsvp.attendance === "ATTENDING", partySize: rsvp.partySize, manageUrl: `/rsvp/manage/${manageToken}` },
    };
  } catch (e) {
    console.error("[rsvp] submit failed", e);
    return { status: "error", message: "Something went wrong saving your RSVP. Please try again in a moment." };
  }
}

export async function updateRsvpAction(token: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const availability = await rsvpAvailability();
  if (!availability.open) return { status: "error", message: availability.reason };
  const parsed = parse(fd);
  if (!parsed.success) return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const updated = await updateRsvpByToken(token, parsed.data);
  if (!updated) return { status: "error", message: "This RSVP link is no longer valid." };
  return { status: "success", message: "Your RSVP has been updated. We've emailed you a copy." };
}

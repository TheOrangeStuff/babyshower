"use server";

import { revalidatePath } from "next/cache";
import { fieldErrors, isBot, str, type FormState } from "@/lib/forms";
import { getHomepageConfig, getSiteSettings } from "../site/settings";
import { cancelReservationByToken, registerInterest, reserveSlot } from "./service";
import { interestSchema, reservationSchema } from "./validation";

async function mealTrainVisible() {
  const site = await getSiteSettings();
  return (await getHomepageConfig(site.activeMode)).showMealTrain;
}

export async function registerInterestAction(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!(await mealTrainVisible())) return { status: "error", message: "The meal train isn't available right now." };
  const parsed = interestSchema.safeParse({ name: str(fd, "name"), email: str(fd, "email"), phone: str(fd, "phone"), note: str(fd, "note") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };
  const done: FormState = { status: "success", message: "Thank you! We'll email you as soon as delivery dates open." };
  if (isBot(fd)) return done;
  await registerInterest(parsed.data);
  return done;
}

export type ReserveData = { date: string; manageUrl: string };

export async function reserveSlotAction(_prev: FormState<ReserveData>, fd: FormData): Promise<FormState<ReserveData>> {
  if (!(await mealTrainVisible())) return { status: "error", message: "The meal train isn't available right now." };
  const parsed = reservationSchema.safeParse({
    slotId: str(fd, "slotId"),
    name: str(fd, "name"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    mealNote: str(fd, "mealNote"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };
  if (isBot(fd)) return { status: "error", message: "Please try again." };
  const result = await reserveSlot(parsed.data);
  revalidatePath("/meal-train");
  if (!result.ok) return { status: "error", message: result.message };
  return { status: "success", data: { date: result.date.toISOString(), manageUrl: `/meal-train/manage/${result.manageToken}` } };
}

export async function cancelReservationAction(token: string, _prev: FormState): Promise<FormState> {
  const ok = await cancelReservationByToken(token);
  revalidatePath("/meal-train");
  return ok ? { status: "success", message: "Your reservation has been cancelled. Thank you for letting us know." } : { status: "error", message: "This reservation was already cancelled." };
}

"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { str, type FormState } from "@/lib/forms";
import { endFamilySession, startFamilySession } from "@/lib/session";
import { consumeFamilyLogin, requestFamilyLogin } from "./service";

export async function requestFamilyLoginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = z.string().trim().toLowerCase().email().safeParse(str(fd, "email"));
  if (!email.success) return { status: "error", fieldErrors: { email: "Please enter a valid email address." } };
  await requestFamilyLogin(email.data);
  // Same answer whether or not the address is on the family list.
  return { status: "success", message: "If that email is on the family list, a sign-in link is on its way. It expires in 30 minutes." };
}

export async function verifyFamilyLoginAction(token: string, _prev: FormState): Promise<FormState> {
  const memberId = await consumeFamilyLogin(token);
  if (!memberId) return { status: "error", message: "This sign-in link has expired or was already used. Please request a new one." };
  await startFamilySession(memberId);
  redirect("/family");
}

export async function familySignOutAction() {
  await endFamilySession();
  redirect("/");
}

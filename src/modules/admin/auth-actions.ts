"use server";

import { redirect } from "next/navigation";
import { isProduction } from "@/lib/env";
import { str } from "@/lib/forms";
import { endAdminSession, startAdminSession } from "@/lib/session";
import { safeEqual } from "@/lib/tokens";

export async function adminLoginAction(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || (isProduction && expected.length < 12)) {
    return { error: "Admin sign-in is not configured. Set ADMIN_PASSWORD (12+ characters in production)." };
  }
  // Slow down guessing.
  await new Promise((r) => setTimeout(r, 400));
  if (!safeEqual(str(fd, "password"), expected)) return { error: "That password isn't right." };
  await startAdminSession();
  redirect("/admin");
}

export async function adminLogoutAction() {
  await endAdminSession();
  redirect("/admin/login");
}

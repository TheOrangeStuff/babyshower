import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { isProduction, sessionSecret } from "./env";
import { sign, verify } from "./tokens";

const ADMIN_COOKIE = "bs_admin";
const FAMILY_COOKIE = "bs_family";
const ADMIN_TTL_S = 60 * 60 * 12;
const FAMILY_TTL_S = 60 * 60 * 24 * 60;

function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: isProduction, sameSite: "lax" as const, path: "/", maxAge };
}

function readSigned(value: string | undefined): string[] | null {
  const payload = verify(value, sessionSecret());
  if (!payload) return null;
  const parts = payload.split(":");
  const exp = Number(parts.at(-1));
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return null;
  return parts;
}

// ---- Admin ----

export async function startAdminSession() {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_TTL_S;
  (await cookies()).set(ADMIN_COOKIE, sign(`admin:${exp}`, sessionSecret()), cookieOptions(ADMIN_TTL_S));
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin() {
  const parts = readSigned((await cookies()).get(ADMIN_COOKIE)?.value);
  return parts?.[0] === "admin";
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

// ---- Family (private announcements and photos) ----

export async function startFamilySession(memberId: string) {
  const exp = Math.floor(Date.now() / 1000) + FAMILY_TTL_S;
  (await cookies()).set(FAMILY_COOKIE, sign(`family:${memberId}:${exp}`, sessionSecret()), cookieOptions(FAMILY_TTL_S));
}

export async function endFamilySession() {
  (await cookies()).delete(FAMILY_COOKIE);
}

/** The signed-in family member, re-checked against the database so removal takes effect at once. */
export async function currentFamilyMember() {
  const parts = readSigned((await cookies()).get(FAMILY_COOKIE)?.value);
  if (parts?.[0] !== "family" || !parts[1]) return null;
  return db.familyMember.findUnique({ where: { id: parts[1] } });
}

export async function canViewPrivate() {
  return (await isAdmin()) || (await currentFamilyMember()) !== null;
}

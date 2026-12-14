import "server-only";

export const isProduction = process.env.NODE_ENV === "production";

export function siteUrl(path = "") {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}

export function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (isProduction) throw new Error("SESSION_SECRET must be set to at least 32 characters");
    return "development-only-session-secret-not-for-production";
  }
  return secret;
}

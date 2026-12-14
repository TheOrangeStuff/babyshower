import "server-only";
import { db } from "@/lib/db";
import { getTheme } from "@/themes";
import { getSiteSettings } from "../site/settings";
import { renderEmail, type EmailBlock } from "./layout";

type SendInput = { to: string; subject: string; preheader: string; blocks: EmailBlock[] };

/**
 * Sends a themed email. With RESEND_API_KEY set it goes through Resend;
 * otherwise it is stored in the dev outbox (/admin/outbox). Never throws:
 * a failed email must not lose a guest's RSVP.
 */
export async function sendEmail(input: SendInput): Promise<boolean> {
  const site = await getSiteSettings();
  const { html, text } = renderEmail(getTheme(site.themeId).email, input);
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Bottle Service <hello@example.com>";

  let status = "outbox";
  let error: string | null = null;
  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [input.to], subject: input.subject, html, text }),
      });
      status = res.ok ? "sent" : "failed";
      if (!res.ok) error = `${res.status} ${(await res.text()).slice(0, 500)}`;
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message : String(e);
    }
  }

  await db.emailLog.create({
    // Bodies contain private management links, so they are only kept for the dev outbox.
    data: {
      to: input.to,
      subject: input.subject,
      html: apiKey ? "" : html,
      text: apiKey ? "" : text,
      provider: apiKey ? "resend" : "outbox",
      status,
      error,
    },
  });
  if (error) console.error(`[email] failed to send "${input.subject}": ${error}`);
  return status !== "failed";
}

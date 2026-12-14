import type { EmailTheme } from "@/themes/types";

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export type EmailBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "details"; rows: [string, string][] }
  | { type: "button"; label: string; href: string }
  | { type: "note"; text: string };

/** Renders a themed, table-based email that works in common clients, plus a plain-text version. */
export function renderEmail(theme: EmailTheme, opts: { preheader: string; blocks: EmailBlock[] }) {
  const t = theme;
  const body = opts.blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
          return `<h1 style="margin:0 0 16px;font-family:${t.serifFont};font-weight:500;font-size:26px;line-height:1.25;color:${t.primary};">${escapeHtml(b.text)}</h1>`;
        case "paragraph":
          return `<p style="margin:0 0 16px;font-family:${t.bodyFont};font-size:16px;line-height:1.6;color:${t.text};">${escapeHtml(b.text).replace(/\n/g, "<br>")}</p>`;
        case "note":
          return `<p style="margin:0 0 16px;font-family:${t.bodyFont};font-size:13px;line-height:1.5;color:${t.muted};">${escapeHtml(b.text)}</p>`;
        case "details":
          return `<table role="presentation" width="100%" style="margin:0 0 20px;border-top:1px solid ${t.accent};border-bottom:1px solid ${t.accent};">${b.rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:8px 0;font-family:${t.bodyFont};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${t.muted};vertical-align:top;width:38%;">${escapeHtml(k)}</td><td style="padding:8px 0;font-family:${t.bodyFont};font-size:15px;color:${t.text};">${escapeHtml(v)}</td></tr>`,
            )
            .join("")}</table>`;
        case "button":
          return `<table role="presentation" style="margin:4px 0 20px;"><tr><td style="border-radius:999px;background:${t.primary};"><a href="${escapeHtml(b.href)}" style="display:inline-block;padding:14px 28px;font-family:${t.bodyFont};font-size:15px;font-weight:600;color:${t.primaryText};text-decoration:none;border-radius:999px;">${escapeHtml(b.label)}</a></td></tr></table>`;
      }
    })
    .join("\n");

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${t.fontsHref ? `<link rel="stylesheet" href="${escapeHtml(t.fontsHref)}">` : ""}</head>
<body style="margin:0;padding:0;background:${t.pageBackground};">
<span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(opts.preheader)}</span>
<table role="presentation" width="100%" style="background:${t.pageBackground};padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:${t.cardBackground};border-radius:16px;overflow:hidden;">
<tr><td style="background:${t.headerBackground};padding:28px 24px;text-align:center;border-bottom:2px solid ${t.accent};">
<div style="font-family:${t.scriptFont};font-size:40px;line-height:1.1;color:${t.primary};">${escapeHtml(t.wordmark)}</div>
</td></tr>
<tr><td style="padding:28px 28px 12px;">${body}</td></tr>
</table></td></tr></table></body></html>`;

  const text = opts.blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
        case "paragraph":
        case "note":
          return b.text;
        case "details":
          return b.rows.map(([k, v]) => `${k}: ${v}`).join("\n");
        case "button":
          return `${b.label}: ${b.href}`;
      }
    })
    .join("\n\n");

  return { html, text: `${t.wordmark}\n\n${text}\n` };
}

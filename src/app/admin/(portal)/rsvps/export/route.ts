import { db } from "@/lib/db";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

function csv(v: string | number | null) {
  const s = v === null ? "" : String(v);
  // Quote everything and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const rsvps = await db.rsvp.findMany({ orderBy: { createdAt: "asc" } });
  const rows = [
    ["Name", "Email", "Attendance", "Guests", "Message", "Received"],
    ...rsvps.map((r) => [r.name, r.email, r.attendance, r.partySize, r.message, r.createdAt.toISOString()]),
  ];
  return new Response(rows.map((r) => r.map(csv).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="rsvps.csv"', "Cache-Control": "no-store" },
  });
}

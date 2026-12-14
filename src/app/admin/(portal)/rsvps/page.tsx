import { Saved, type SearchParams } from "@/components/admin";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "RSVPs" };

/** Historical RSVPs stay available to admins in every lifecycle mode. */
export default async function RsvpsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const rsvps = await db.rsvp.findMany({ orderBy: { createdAt: "desc" } });
  const emailCounts = new Map<string, number>();
  for (const r of rsvps) emailCounts.set(r.email, (emailCounts.get(r.email) ?? 0) + 1);
  const guests = rsvps.filter((r) => r.attendance === "ATTENDING").reduce((n, r) => n + r.partySize, 0);
  return (
    <>
      <h1>RSVPs</h1>
      <Saved sp={sp} />
      <p>{rsvps.length} replies · {guests} guests attending · <a href="/admin/rsvps/export">Download CSV</a></p>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Reply</th><th>Guests</th><th>Message</th><th>Received</th></tr></thead>
          <tbody>
            {rsvps.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.email}{(emailCounts.get(r.email) ?? 0) > 1 && <> <span className="pill pill--warn">duplicate</span></>}</td>
                <td>{r.attendance === "ATTENDING" ? <span className="pill pill--ok">Attending</span> : <span className="pill">Declined</span>}</td>
                <td>{r.partySize || "–"}</td>
                <td style={{ maxWidth: 280 }}>{r.message}</td>
                <td>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(r.createdAt)}</td>
              </tr>
            ))}
            {rsvps.length === 0 && <tr><td colSpan={6}>No RSVPs yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

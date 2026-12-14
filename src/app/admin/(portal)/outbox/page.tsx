import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Email log" };

/** Without an email provider configured, this is the development outbox: it shows each email's full content. */
export default async function OutboxPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireAdmin();
  const { id } = await searchParams;
  const emails = await db.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const selected = id ? emails.find((e) => e.id === id) : undefined;
  return (
    <>
      <h1>Email log</h1>
      <p className="field__hint">
        {process.env.RESEND_API_KEY ? "Emails are being delivered through Resend." : "No email provider is configured, so emails are kept here instead of being sent."}
      </p>
      {selected && selected.html && (
        <div className="card">
          <h2>{selected.subject}</h2>
          <iframe title="Email preview" srcDoc={selected.html} sandbox="" style={{ width: "100%", height: 640, border: "1px solid var(--color-border)", borderRadius: 8 }} />
        </div>
      )}
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>To</th><th>Subject</th><th>Status</th><th>When</th></tr></thead>
          <tbody>
            {emails.map((e) => (
              <tr key={e.id}>
                <td>{e.to}</td>
                <td>{e.html ? <a href={`/admin/outbox?id=${e.id}`}>{e.subject}</a> : e.subject}</td>
                <td><span className={`pill ${e.status === "failed" ? "pill--warn" : "pill--ok"}`}>{e.status}</span>{e.error && <div className="field__hint">{e.error}</div>}</td>
                <td>{new Intl.DateTimeFormat("en-US", { dateStyle: "short", timeStyle: "short" }).format(e.createdAt)}</td>
              </tr>
            ))}
            {emails.length === 0 && <tr><td colSpan={4}>No emails yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

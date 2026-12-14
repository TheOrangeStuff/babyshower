import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  await requireAdmin();
  const subs = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Subscribers</h1>
      <p className="field__hint">Subscribers confirm by email and manage their own preferences. Subscribing does not give access to the private family album; add people under Family album for that.</p>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Email</th><th>Status</th><th>Family updates</th><th>Meal train</th><th>Source</th><th>Since</th></tr></thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id}>
                <td>{s.email}{s.name && <div className="field__hint">{s.name}</div>}</td>
                <td><span className={`pill ${s.status === "CONFIRMED" ? "pill--ok" : s.status === "PENDING" ? "pill--warn" : ""}`}>{s.status.toLowerCase()}</span></td>
                <td>{s.familyUpdates ? "Yes" : "–"}</td>
                <td>{s.mealTrainUpdates ? "Yes" : "–"}</td>
                <td>{s.source}</td>
                <td>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(s.createdAt)}</td>
              </tr>
            ))}
            {subs.length === 0 && <tr><td colSpan={6}>No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

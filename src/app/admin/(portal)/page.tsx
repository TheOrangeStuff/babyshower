import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { missingEventFields } from "@/modules/event/readiness";
import { MODES } from "@/modules/homepage/defaults";
import { getEventSettings, getSiteSettings } from "@/modules/site/settings";

export default async function AdminOverview() {
  await requireAdmin();
  const [site, event, rsvps, registry, interest, slots, subs, members] = await Promise.all([
    getSiteSettings(),
    getEventSettings(),
    db.rsvp.groupBy({ by: ["attendance"], _count: true, _sum: { partySize: true } }),
    db.registryLink.count(),
    db.mealTrainInterest.count(),
    db.mealSlot.count(),
    db.subscriber.count({ where: { status: "CONFIRMED" } }),
    db.familyMember.count(),
  ]);
  const attending = rsvps.find((r) => r.attendance === "ATTENDING");
  const declined = rsvps.find((r) => r.attendance === "DECLINED");
  const missing = missingEventFields(event);
  const todo = [
    ...missing.map((m) => `Add the ${m.toLowerCase()}`),
    ...(missing.length === 0 && !event.confirmed ? ["Mark event details as confirmed (required before they appear in production)"] : []),
    ...(registry === 0 ? ["Add at least one registry link"] : []),
    ...(!process.env.RESEND_API_KEY ? ["Set RESEND_API_KEY so emails are delivered (they're only logged right now)"] : []),
  ];

  return (
    <>
      <h1>Overview</h1>
      <div className="card">
        <h2>Homepage mode</h2>
        <p><strong>{MODES.find((m) => m.value === site.activeMode)?.label}</strong> · <Link href="/admin/homepage">Change</Link></p>
        <p className="field__hint">Meal train: {site.mealTrainActive ? "open for reservations" : "collecting interest"}</p>
      </div>
      <div className="admin-grid admin-grid--2">
        <div className="card"><div className="stat">{attending?._sum.partySize ?? 0}</div>guests attending ({attending?._count ?? 0} RSVPs)</div>
        <div className="card"><div className="stat">{declined?._count ?? 0}</div>unable to attend</div>
        <div className="card"><div className="stat">{interest}</div>meal train volunteers interested · {slots} delivery dates</div>
        <div className="card"><div className="stat">{subs}</div>confirmed subscribers · {members} family members</div>
      </div>
      <div className="card">
        <h2>Before publishing</h2>
        {todo.length === 0 ? <p><span className="pill pill--ok">Ready</span> Everything required is in place.</p> : (
          <ul>{todo.map((t) => <li key={t}>{t}</li>)}</ul>
        )}
      </div>
    </>
  );
}

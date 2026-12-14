import { Field, Saved, type SearchParams } from "@/components/admin";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/modules/event/readiness";
import {
  addMealSlotsAction, deleteMealSlotAction, notifyMealTrainOpenAction, saveMealTrainSettingsAction, setMealTrainActiveAction,
} from "@/modules/meal-train/admin-actions";
import { getMealTrainSettings, getSiteSettings } from "@/modules/site/settings";

export const metadata = { title: "Meal train" };

export default async function MealTrainAdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const [site, settings, interest, slots] = await Promise.all([
    getSiteSettings(),
    getMealTrainSettings(),
    db.mealTrainInterest.findMany({ orderBy: { createdAt: "asc" } }),
    db.mealSlot.findMany({ orderBy: { date: "asc" }, include: { reservation: true } }),
  ]);
  return (
    <>
      <h1>Meal train</h1>
      <Saved sp={sp} />

      <form action={setMealTrainActiveAction} className="card form">
        <h2>Status {site.mealTrainActive ? <span className="pill pill--ok">Open for reservations</span> : <span className="pill">Collecting interest</span>}</h2>
        <p className="field__hint" style={{ margin: 0 }}>Before it opens, guests can register interest. Once open, they can reserve the delivery dates below. This never opens automatically.</p>
        <input type="hidden" name="active" value={site.mealTrainActive ? "" : "true"} />
        <button className="btn btn--primary" type="submit">{site.mealTrainActive ? "Close reservations" : "Open the meal train"}</button>
      </form>

      {site.mealTrainActive && (
        <form action={notifyMealTrainOpenAction} className="card">
          <p>Let the {interest.length} interested volunteers and meal-train subscribers know dates are open.</p>
          <button className="btn btn--secondary" type="submit">Email volunteers</button>
        </form>
      )}

      <form action={saveMealTrainSettingsAction} className="card form">
        <h2>Information</h2>
        <Field label="Introduction (public)"><textarea className="textarea" name="intro" defaultValue={settings.intro} rows={3} /></Field>
        <Field label="Dietary notes (public)"><input className="input" name="dietaryNotes" defaultValue={settings.dietaryNotes ?? ""} /></Field>
        <Field label="Delivery instructions (private)" hint="Address, drop-off time, cooler on the porch… Only shown to volunteers who have reserved a date.">
          <textarea className="textarea" name="deliveryInstructions" defaultValue={settings.deliveryInstructions ?? ""} rows={3} />
        </Field>
        <button className="btn btn--primary" type="submit">Save</button>
      </form>

      <div className="card">
        <h2>Delivery dates</h2>
        <form action={addMealSlotsAction} className="row" style={{ marginBottom: "1rem" }}>
          <Field label="From"><input className="input" type="date" name="start" required /></Field>
          <Field label="To"><input className="input" type="date" name="end" /></Field>
          <Field label="Note"><input className="input" name="note" placeholder="Optional, e.g. Dinner by 6pm" /></Field>
          <button className="btn btn--secondary" type="submit" style={{ flex: "0 0 auto" }}>Add dates</button>
        </form>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Volunteer</th><th>Bringing</th><th></th></tr></thead>
            <tbody>
              {slots.map((s) => (
                <tr key={s.id}>
                  <td>{formatDate(s.date, { weekday: "short", month: "short", day: "numeric" })}{s.note && <div className="field__hint">{s.note}</div>}</td>
                  <td>{s.reservation ? <>{s.reservation.name}<div className="field__hint">{s.reservation.email}{s.reservation.phone && ` · ${s.reservation.phone}`}</div></> : <span className="pill">Open</span>}</td>
                  <td>{s.reservation?.mealNote}</td>
                  <td>
                    <form action={deleteMealSlotAction}><input type="hidden" name="id" value={s.id} /><button className="btn btn--ghost" type="submit">{s.reservation ? "Remove date & booking" : "Remove"}</button></form>
                  </td>
                </tr>
              ))}
              {slots.length === 0 && <tr><td colSpan={4}>No delivery dates yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card table-wrap">
        <h2>Interested volunteers ({interest.length})</h2>
        <table className="table">
          <thead><tr><th>Name</th><th>Contact</th><th>Note</th></tr></thead>
          <tbody>
            {interest.map((i) => (
              <tr key={i.id}><td>{i.name}</td><td>{i.email}{i.phone && <div className="field__hint">{i.phone}</div>}</td><td>{i.note}</td></tr>
            ))}
            {interest.length === 0 && <tr><td colSpan={3}>Nobody yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

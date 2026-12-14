import { Field, Saved, Toggle, type SearchParams } from "@/components/admin";
import { requireAdmin } from "@/lib/session";
import { saveEventAction, saveFamilyProfileAction } from "@/modules/event/admin-actions";
import { missingEventFields } from "@/modules/event/readiness";
import { getEventSettings, getFamilyProfile, getSiteSettings } from "@/modules/site/settings";
import { themes } from "@/themes";

export const metadata = { title: "Event & family" };

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

export default async function EventSettingsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const [event, family, site] = await Promise.all([getEventSettings(), getFamilyProfile(), getSiteSettings()]);
  const missing = missingEventFields(event);
  return (
    <>
      <h1>Event & family</h1>
      {sp.error === "incomplete" ? (
        <div role="alert" className="form-message form-message--error" style={{ marginBottom: "1rem" }}>Saved, but not marked confirmed: {missing.join(", ")} still missing.</div>
      ) : <Saved sp={sp} />}

      <form action={saveEventAction} className="card form">
        <h2>Event details {event.confirmed ? <span className="pill pill--ok">Confirmed</span> : <span className="pill pill--warn">Not confirmed</span>}</h2>
        <p className="field__hint" style={{ margin: 0 }}>
          Until these are confirmed, the live site says “details coming soon” and doesn't accept RSVPs. Development shows labelled placeholders.
        </p>
        <div className="row">
          <Field label="Date"><input className="input" type="date" name="eventDate" defaultValue={iso(event.eventDate)} /></Field>
          <Field label="Time" hint="As guests should read it, e.g. 2:00 – 5:00 PM"><input className="input" name="timeText" defaultValue={event.timeText ?? ""} /></Field>
        </div>
        <Field label="Venue name"><input className="input" name="locationName" defaultValue={event.locationName ?? ""} /></Field>
        <Field label="Venue address"><input className="input" name="locationAddress" defaultValue={event.locationAddress ?? ""} /></Field>
        <Field label="Directions link" hint="Optional. Leave blank to link to Google Maps for the address."><input className="input" name="directionsUrl" defaultValue={event.directionsUrl ?? ""} /></Field>
        <div className="row">
          <Field label="RSVP deadline"><input className="input" type="date" name="rsvpDeadline" defaultValue={iso(event.rsvpDeadline)} /></Field>
          <Field label="Time zone"><input className="input" name="timezone" defaultValue={event.timezone} /></Field>
        </div>
        <Toggle name="confirmed" label="These details are confirmed and can be published" defaultChecked={event.confirmed} />
        <button className="btn btn--primary" type="submit">Save event details</button>
      </form>

      <form action={saveFamilyProfileAction} className="card form">
        <h2>Family & theme</h2>
        <Field label="Parents' names, as shown on the invitation"><input className="input" name="parentsNames" defaultValue={family.parentsNames} required /></Field>
        <Field label="Baby's name" hint="Optional. Only add it when the family is ready to share."><input className="input" name="babyName" defaultValue={family.babyName ?? ""} /></Field>
        <Field label="Theme">
          <select className="select" name="themeId" defaultValue={site.themeId}>
            {Object.values(themes).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <button className="btn btn--primary" type="submit">Save</button>
      </form>
    </>
  );
}

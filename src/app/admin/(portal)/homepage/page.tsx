import Link from "next/link";
import { Field, Saved, Toggle, type SearchParams } from "@/components/admin";
import { requireAdmin } from "@/lib/session";
import { LifecycleMode } from "@/generated/prisma/enums";
import { resetHomepageConfigAction, saveHomepageConfigAction, setActiveModeAction } from "@/modules/homepage/admin-actions";
import { CTA_TARGETS, MODES } from "@/modules/homepage/defaults";
import { mediaUrl } from "@/modules/media/service";
import { getHomepageConfig, getSiteSettings } from "@/modules/site/settings";

export const metadata = { title: "Homepage settings" };

export default async function HomepageSettingsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const site = await getSiteSettings();
  const editing = (typeof sp.mode === "string" && sp.mode in LifecycleMode ? sp.mode : site.activeMode) as LifecycleMode;
  const c = await getHomepageConfig(editing);

  return (
    <>
      <h1>Homepage settings</h1>
      <Saved sp={sp} />

      <form action={setActiveModeAction} className="card form">
        <h2>Active lifecycle mode</h2>
        <p className="field__hint" style={{ margin: 0 }}>Visitors see the active mode. Nothing changes automatically: switch modes here when you're ready.</p>
        <div className="toggle-list">
          {MODES.map((m) => (
            <label key={m.value} className="check">
              <input type="radio" name="mode" value={m.value} defaultChecked={site.activeMode === m.value} />
              <span><strong>{m.label}</strong><span className="field__hint" style={{ display: "block" }}>{m.description}</span></span>
            </label>
          ))}
        </div>
        <button className="btn btn--primary" type="submit">Make this mode live</button>
      </form>

      <nav className="tabs" aria-label="Edit mode content">
        {MODES.map((m) => (
          <Link key={m.value} href={`/admin/homepage?mode=${m.value}`} aria-current={editing === m.value ? "page" : undefined}>
            {m.label}{site.activeMode === m.value ? " (live)" : ""}
          </Link>
        ))}
      </nav>

      <form action={saveHomepageConfigAction} className="card form">
        <input type="hidden" name="mode" value={editing} />
        <h2>Content for {MODES.find((m) => m.value === editing)?.label}</h2>
        <Field label="Small line above the heading"><input className="input" name="eyebrow" defaultValue={c.eyebrow} maxLength={80} /></Field>
        <Field label="Hero heading"><input className="input" name="heading" defaultValue={c.heading} maxLength={80} required /></Field>
        <Toggle name="showHonorees" label="Show “In honor of” and the parents' names" defaultChecked={c.showHonorees} />
        <Field label="Hero message"><textarea className="textarea" name="message" defaultValue={c.message} maxLength={600} rows={3} /></Field>
        <Field label="Featured image" hint="Optional. JPEG, PNG or WebP up to 4 MB. Shown publicly under the hero message.">
          {c.featuredImageId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(c.featuredImageId)} alt="Current featured image" style={{ maxWidth: 160, borderRadius: 8 }} />
          )}
          <input className="input" type="file" name="featuredImage" accept="image/jpeg,image/png,image/webp,image/gif" />
        </Field>
        {c.featuredImageId && <Toggle name="removeImage" label="Remove the current image" defaultChecked={false} />}
        <div className="row">
          <Field label="Primary button label"><input className="input" name="ctaLabel" defaultValue={c.ctaLabel} maxLength={40} required /></Field>
          <Field label="Primary button destination">
            <select className="select" name="ctaTarget" defaultValue={c.ctaTarget}>
              {CTA_TARGETS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Custom link" hint="Only used when the destination is “Custom link”. Starts with https:// or /."><input className="input" name="ctaUrl" defaultValue={c.ctaUrl ?? ""} /></Field>
        <fieldset className="field toggle-list">
          <legend>Visible sections</legend>
          <Toggle name="showEventDetails" label="Event details" defaultChecked={c.showEventDetails} />
          <Toggle name="showRsvp" label="RSVP" defaultChecked={c.showRsvp} hint="New RSVPs are only accepted in mode A, whatever this says." />
          <Toggle name="showRegistry" label="Gift registry" defaultChecked={c.showRegistry} />
          <Toggle name="showMealTrain" label="Meal train" defaultChecked={c.showMealTrain} />
          <Toggle name="showUpdates" label="Family updates subscription" defaultChecked={c.showUpdates} />
          <Toggle name="showFamilyLink" label="Link to the private family album" defaultChecked={c.showFamilyLink} hint="The album always requires sign-in; this only shows the link." />
        </fieldset>
        <button className="btn btn--primary" type="submit">Save content</button>
      </form>

      <form action={resetHomepageConfigAction} className="card">
        <input type="hidden" name="mode" value={editing} />
        <p className="field__hint">Restore this mode's suggested wording and visibility.</p>
        <button className="btn btn--secondary" type="submit">Reset to defaults</button>
      </form>
    </>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { FormMessage, Honeypot, SubmitButton, TextAreaField, TextField } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { submitRsvpAction, type RsvpResult } from "@/modules/rsvp/actions";
import { MAX_PARTY_SIZE } from "@/modules/rsvp/validation";

const initial: FormState<RsvpResult> = { status: "idle" };

export function RsvpSection({ label, parents, links }: {
  label: string;
  parents: string;
  links: { registry: boolean; mealTrain: boolean };
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(submitRsvpAction, initial);
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED" | null>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);

  // Open automatically for links to /#rsvp (e.g. from an email, a QR code, or the hero button).
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#rsvp") setOpen(true);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLInputElement>("input:not([tabindex='-1'])")?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (state.status === "success") confirmRef.current?.focus();
  }, [state.status]);

  if (state.status === "success" && state.data) {
    const d = state.data;
    const first = d.name.split(" ")[0];
    return (
      <section id="rsvp" className="card confirmation" aria-live="polite">
        <h2 ref={confirmRef} tabIndex={-1} className="confirmation__title">{d.attending ? `Cheers, ${first}!` : `Thank you, ${first}`}</h2>
        <p>
          {d.attending
            ? `We can't wait to celebrate with you${d.partySize > 1 ? ` and your party of ${d.partySize}` : ""}. `
            : `We'll miss you, and we're so grateful you're celebrating ${parents} from afar. `}
          A confirmation is on its way to your inbox.
        </p>
        <p className="field__hint">Need to make a change later? Use the link in your email, or bookmark your private RSVP page.</p>
        <div className="confirmation__actions">
          <Link className="btn btn--secondary btn--block" href={d.manageUrl}>Manage my RSVP</Link>
          {links.registry && <Link className="btn btn--ghost" href="/registry">Browse the gift registry</Link>}
          {links.mealTrain && <Link className="btn btn--ghost" href="/meal-train">Help with the meal train</Link>}
          <a className="btn btn--ghost" href="#top">Back to the invitation</a>
        </div>
      </section>
    );
  }

  return (
    <section id="rsvp" aria-label="RSVP">
      <button
        type="button"
        className="btn btn--primary btn--hero"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </button>
      <div id={panelId} ref={panelRef} className="card rsvp-panel" hidden={!open}>
        <form action={action} className="form" noValidate>
          <FormMessage state={state} />
          <TextField id="name" label="Your name" autoComplete="name" error={state.fieldErrors?.name} />
          <TextField id="email" label="Email address" type="email" autoComplete="email" inputMode="email" error={state.fieldErrors?.email} hint="We'll send your confirmation here." />
          <fieldset className="field">
            <legend>Will you be joining us?</legend>
            <div className="choice-row">
              <label className="choice"><input type="radio" name="attendance" value="ATTENDING" required onChange={() => setAttendance("ATTENDING")} />Joyfully accepts</label>
              <label className="choice"><input type="radio" name="attendance" value="DECLINED" onChange={() => setAttendance("DECLINED")} />Regretfully declines</label>
            </div>
            {state.fieldErrors?.attendance && <span className="field__error">{state.fieldErrors.attendance}</span>}
          </fieldset>
          {attendance === "ATTENDING" && (
            <div className="field">
              <label htmlFor="partySize">Number of guests, including you</label>
              <select id="partySize" name="partySize" className="select" defaultValue="1" aria-invalid={state.fieldErrors?.partySize ? true : undefined}>
                {Array.from({ length: MAX_PARTY_SIZE }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
              </select>
              {state.fieldErrors?.partySize && <span className="field__error">{state.fieldErrors.partySize}</span>}
            </div>
          )}
          <TextAreaField id="message" label="A note for the parents-to-be" optional rows={3} maxLength={1000} error={state.fieldErrors?.message} />
          <div className="field">
            <label className="check"><input type="checkbox" name="familyUpdates" />Send me family updates, like the baby announcement</label>
            <label className="check"><input type="checkbox" name="mealTrainUpdates" />Email me about the meal train after the baby arrives</label>
          </div>
          <Honeypot />
          <SubmitButton pendingLabel="Sending your RSVP…">Send RSVP</SubmitButton>
        </form>
      </div>
    </section>
  );
}

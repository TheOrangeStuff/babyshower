"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FormMessage, Honeypot, SubmitButton, TextAreaField, TextField } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { registerInterestAction, reserveSlotAction, type ReserveData } from "@/modules/meal-train/actions";

export function InterestForm() {
  const [state, action] = useActionState(registerInterestAction, { status: "idle" } as FormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="form" noValidate>
      <FormMessage state={state} />
      <TextField id="name" label="Your name" autoComplete="name" error={state.fieldErrors?.name} />
      <TextField id="email" label="Email address" type="email" autoComplete="email" inputMode="email" error={state.fieldErrors?.email} />
      <TextField id="phone" label="Phone" type="tel" autoComplete="tel" optional />
      <TextAreaField id="note" label="Anything we should know?" optional rows={2} maxLength={500} placeholder="e.g. I'm free on weekends, I make a great lasagna" />
      <Honeypot />
      <SubmitButton pendingLabel="Saving…">Count me in</SubmitButton>
    </form>
  );
}

type Slot = { id: string; label: string; weekday: string; note: string | null; taken: boolean };

export function ReserveForm({ slots }: { slots: Slot[] }) {
  const [state, action] = useActionState(reserveSlotAction, { status: "idle" } as FormState<ReserveData>);
  const [slotId, setSlotId] = useState<string | null>(null);

  if (state.status === "success" && state.data) {
    const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(state.data.date));
    return (
      <div className="card confirmation" role="status">
        <h2 className="confirmation__title">Thank you!</h2>
        <p>You&apos;re bringing a meal on <strong>{date}</strong>. We&apos;ve emailed you the delivery details.</p>
        <div className="confirmation__actions">
          <Link className="btn btn--secondary btn--block" href={state.data.manageUrl}>View delivery details</Link>
          <Link className="btn btn--ghost" href="/">Back to home</Link>
        </div>
      </div>
    );
  }

  const open = slots.filter((s) => !s.taken);
  return (
    <form action={action} className="form" noValidate>
      <FormMessage state={state} />
      <fieldset className="field">
        <legend>Choose a date</legend>
        {open.length === 0 && <p className="field__hint">Every date is covered right now. Thank you, everyone!</p>}
        <div className="slot-grid">
          {slots.map((s) => (
            <label key={s.id} className={`choice slot${s.taken ? " slot--taken" : ""}`}>
              <input type="radio" name="slotId" value={s.id} disabled={s.taken} onChange={() => setSlotId(s.id)} />
              <span>{s.weekday}</span>
              <strong>{s.label}</strong>
              {s.taken ? <small>Taken</small> : s.note ? <small>{s.note}</small> : null}
            </label>
          ))}
        </div>
        {state.fieldErrors?.slotId && <span className="field__error">{state.fieldErrors.slotId}</span>}
      </fieldset>
      {slotId && (
        <>
          <TextField id="name" label="Your name" autoComplete="name" error={state.fieldErrors?.name} />
          <TextField id="email" label="Email address" type="email" autoComplete="email" inputMode="email" error={state.fieldErrors?.email} hint="We'll email you the delivery details." />
          <TextField id="phone" label="Phone" type="tel" autoComplete="tel" optional />
          <TextAreaField id="mealNote" label="What are you planning to bring?" optional rows={2} maxLength={500} />
          <Honeypot />
          <SubmitButton pendingLabel="Reserving…">Reserve this date</SubmitButton>
        </>
      )}
    </form>
  );
}

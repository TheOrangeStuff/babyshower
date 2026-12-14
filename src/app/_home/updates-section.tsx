"use client";

import { useActionState } from "react";
import { FormMessage, Honeypot, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { subscribeAction } from "@/modules/updates/actions";

export function UpdatesSection({ mascot }: { mascot: React.ReactNode }) {
  const [state, action] = useActionState(subscribeAction, { status: "idle" } as FormState);
  return (
    <section id="updates" className="updates" aria-labelledby="updates-title">
      {mascot}
      <div>
        <h2 id="updates-title" className="updates__title">Stay in the loop</h2>
        <p className="updates__copy">Baby announcements, photographs and little moments worth sharing.</p>
        {state.status === "success" ? (
          <FormMessage state={state} />
        ) : (
          <form action={action} className="inline-form" noValidate>
            <FormMessage state={state} />
            <input type="hidden" name="familyUpdates" value="true" />
            <label htmlFor="updates-email" className="visually-hidden">Email address</label>
            <input id="updates-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="Your email address" className="input" required aria-invalid={state.fieldErrors?.email ? true : undefined} />
            {state.fieldErrors?.email && <span className="field__error">{state.fieldErrors.email}</span>}
            <label className="check"><input type="checkbox" name="mealTrainUpdates" />Also email me about the meal train</label>
            <Honeypot />
            <SubmitButton className="btn btn--secondary btn--block" pendingLabel="Subscribing…">Subscribe to family updates</SubmitButton>
            <p className="field__hint">We'll email you a link to confirm. Unsubscribe any time.</p>
          </form>
        )}
      </div>
    </section>
  );
}

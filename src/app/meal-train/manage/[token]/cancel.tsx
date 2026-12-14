"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { cancelReservationAction } from "@/modules/meal-train/actions";

export function CancelReservation({ token }: { token: string }) {
  const [state, action] = useActionState(cancelReservationAction.bind(null, token), { status: "idle" } as FormState);
  const [confirming, setConfirming] = useState(false);
  if (state.status !== "idle") return <FormMessage state={state} />;
  if (!confirming) {
    return <button type="button" className="btn btn--ghost" onClick={() => setConfirming(true)}>I can no longer make this date</button>;
  }
  return (
    <form action={action} className="form">
      <p>Cancel your meal delivery? The date will open up for someone else.</p>
      <SubmitButton className="btn btn--danger btn--block" pendingLabel="Cancelling…">Yes, cancel my reservation</SubmitButton>
      <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>Keep my reservation</button>
    </form>
  );
}

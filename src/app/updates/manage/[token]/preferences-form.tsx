"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { updatePreferencesAction } from "@/modules/updates/actions";

export function PreferencesForm({ token, initial }: { token: string; initial: { familyUpdates: boolean; mealTrainUpdates: boolean } }) {
  const [state, action] = useActionState(updatePreferencesAction.bind(null, token), { status: "idle" } as FormState);
  return (
    <form action={action} className="form">
      <FormMessage state={state} />
      <label className="check"><input type="checkbox" name="familyUpdates" defaultChecked={initial.familyUpdates} />Family updates: announcements and little moments</label>
      <label className="check"><input type="checkbox" name="mealTrainUpdates" defaultChecked={initial.mealTrainUpdates} />Meal train news</label>
      <SubmitButton pendingLabel="Saving…">Save preferences</SubmitButton>
      <SubmitButton className="btn btn--ghost" name="intent" value="unsubscribe" pendingLabel="Unsubscribing…">Unsubscribe from everything</SubmitButton>
    </form>
  );
}

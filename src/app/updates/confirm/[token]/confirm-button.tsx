"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { confirmSubscriptionAction } from "@/modules/updates/actions";

export function ConfirmButton({ token }: { token: string }) {
  const [state, action] = useActionState(confirmSubscriptionAction.bind(null, token), { status: "idle" } as FormState<{ manageUrl: string }>);
  if (state.status !== "idle") {
    return (
      <>
        <FormMessage state={state} />
        {state.data && <p style={{ marginTop: "1rem" }}><Link href={state.data.manageUrl}>Manage your preferences</Link></p>}
      </>
    );
  }
  return (
    <form action={action}>
      <SubmitButton pendingLabel="Confirming…">Confirm subscription</SubmitButton>
    </form>
  );
}

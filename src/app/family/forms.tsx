"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton, TextField } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { familySignOutAction, requestFamilyLoginAction } from "@/modules/family/actions";

export function LoginForm() {
  const [state, action] = useActionState(requestFamilyLoginAction, { status: "idle" } as FormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="form" noValidate>
      <TextField id="email" label="Email address" type="email" autoComplete="email" inputMode="email" error={state.fieldErrors?.email} />
      <SubmitButton pendingLabel="Sending…">Email me a sign-in link</SubmitButton>
    </form>
  );
}

export function SignOutButton() {
  return (
    <form action={familySignOutAction}>
      <button className="btn btn--ghost" type="submit">Sign out</button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/form";
import { adminLoginAction } from "@/modules/admin/auth-actions";

export function LoginForm() {
  const [state, action] = useActionState(adminLoginAction, {});
  return (
    <form action={action} className="form">
      {state.error && <div role="alert" className="form-message form-message--error">{state.error}</div>}
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { verifyFamilyLoginAction } from "@/modules/family/actions";

export function VerifyButton({ token }: { token: string }) {
  const [state, action] = useActionState(verifyFamilyLoginAction.bind(null, token), { status: "idle" } as FormState);
  return (
    <form action={action} className="form">
      <FormMessage state={state} />
      {state.status === "error" ? <Link href="/family">Request a new link</Link> : <SubmitButton pendingLabel="Signing in…">Continue to the family album</SubmitButton>}
    </form>
  );
}

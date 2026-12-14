"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/forms";

export function SubmitButton({ children, pendingLabel = "Sending…", className = "btn btn--primary btn--block", name, value }: {
  children: React.ReactNode; pendingLabel?: string; className?: string; name?: string; value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending} name={name} value={value}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState<unknown> }) {
  if (!state.message) return null;
  return (
    <div role={state.status === "error" ? "alert" : "status"} className={`form-message form-message--${state.status === "error" ? "error" : "success"}`}>
      {state.message}
    </div>
  );
}

/** Hidden field that only bots fill in. */
export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

type FieldProps = {
  id: string; label: string; error?: string; hint?: string; optional?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function TextField({ id, label, error, hint, optional, ...input }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="field__hint"> (optional)</span>}</label>
      {hint && <span id={`${id}-hint`} className="field__hint">{hint}</span>}
      <input id={id} name={id} className="input" aria-invalid={error ? true : undefined} aria-describedby={describedBy} required={!optional} {...input} />
      {error && <span id={`${id}-error`} className="field__error">{error}</span>}
    </div>
  );
}

export function TextAreaField({ id, label, error, optional, ...rest }: {
  id: string; label: string; error?: string; optional?: boolean;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="field__hint"> (optional)</span>}</label>
      <textarea id={id} name={id} className="textarea" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && <span id={`${id}-error`} className="field__error">{error}</span>}
    </div>
  );
}

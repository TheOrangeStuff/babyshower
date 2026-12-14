"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton, TextAreaField, TextField } from "@/components/form";
import type { FormState } from "@/lib/forms";
import { updateRsvpAction } from "@/modules/rsvp/actions";
import { MAX_PARTY_SIZE } from "@/modules/rsvp/validation";

export function EditRsvpForm({ token, initial }: {
  token: string;
  initial: { name: string; attendance: "ATTENDING" | "DECLINED"; partySize: number; message: string };
}) {
  const [state, action] = useActionState(updateRsvpAction.bind(null, token), { status: "idle" } as FormState);
  const [attendance, setAttendance] = useState(initial.attendance);
  return (
    <form action={action} className="form" noValidate>
      <h2 style={{ fontSize: "1.3rem", margin: 0 }}>Change your reply</h2>
      <FormMessage state={state} />
      <TextField id="name" label="Your name" defaultValue={initial.name} autoComplete="name" error={state.fieldErrors?.name} />
      <fieldset className="field">
        <legend>Will you be joining us?</legend>
        <div className="choice-row">
          <label className="choice"><input type="radio" name="attendance" value="ATTENDING" defaultChecked={attendance === "ATTENDING"} onChange={() => setAttendance("ATTENDING")} />Joyfully accepts</label>
          <label className="choice"><input type="radio" name="attendance" value="DECLINED" defaultChecked={attendance === "DECLINED"} onChange={() => setAttendance("DECLINED")} />Regretfully declines</label>
        </div>
      </fieldset>
      {attendance === "ATTENDING" && (
        <div className="field">
          <label htmlFor="partySize">Number of guests, including you</label>
          <select id="partySize" name="partySize" className="select" defaultValue={String(initial.partySize)}>
            {Array.from({ length: MAX_PARTY_SIZE }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
      )}
      <TextAreaField id="message" label="A note for the parents-to-be" optional rows={3} maxLength={1000} defaultValue={initial.message} />
      <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
    </form>
  );
}

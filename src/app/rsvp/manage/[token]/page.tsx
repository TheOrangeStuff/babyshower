import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { findRsvpByToken, rsvpAvailability } from "@/modules/rsvp/service";
import { EditRsvpForm } from "./edit-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your RSVP", referrer: "no-referrer" };

export default async function ManageRsvpPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const rsvp = await findRsvpByToken(token);
  if (!rsvp) notFound();
  const availability = await rsvpAvailability();
  return (
    <PageShell title="Your RSVP" subtitle={`Sent by ${rsvp.name}`}>
      <div className="card">
        <p>
          {rsvp.attendance === "ATTENDING"
            ? `You're coming${rsvp.partySize > 1 ? ` with a party of ${rsvp.partySize}` : ""}. We can't wait to see you!`
            : "You let us know you can't make it. Thank you for replying."}
        </p>
        {availability.open ? (
          <EditRsvpForm
            token={token}
            initial={{ name: rsvp.name, attendance: rsvp.attendance, partySize: rsvp.partySize || 1, message: rsvp.message ?? "" }}
          />
        ) : (
          <p className="notice">{availability.reason}</p>
        )}
      </div>
    </PageShell>
  );
}

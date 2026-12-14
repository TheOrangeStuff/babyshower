import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { findByConfirmToken } from "@/modules/updates/service";
import { ConfirmButton } from "./confirm-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Confirm subscription", referrer: "no-referrer" };

/** Confirmation needs a button press, so email link scanners can't subscribe someone by visiting the link. */
export default async function ConfirmPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sub = await findByConfirmToken(token);
  if (!sub) notFound();
  return (
    <PageShell title="Stay in the loop" subtitle="One tap and you're on the list">
      <div className="card">
        <p>
          Confirm that <strong>{sub.email}</strong> should receive{" "}
          {[sub.familyUpdates && "family updates", sub.mealTrainUpdates && "meal train news"].filter(Boolean).join(" and ")}.
        </p>
        <ConfirmButton token={token} />
      </div>
    </PageShell>
  );
}

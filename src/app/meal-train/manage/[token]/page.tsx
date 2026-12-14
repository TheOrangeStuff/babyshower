import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { formatDate } from "@/modules/event/readiness";
import { findReservationByToken } from "@/modules/meal-train/service";
import { getMealTrainSettings } from "@/modules/site/settings";
import { CancelReservation } from "./cancel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your meal delivery", referrer: "no-referrer" };

export default async function ManageReservationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const reservation = await findReservationByToken(token);
  if (!reservation) notFound();
  const settings = await getMealTrainSettings();
  return (
    <PageShell title="Your meal delivery" subtitle={formatDate(reservation.slot.date)}>
      <div className="card">
        <p>Thank you, {reservation.name.split(" ")[0]}! Here&apos;s everything you need.</p>
        <h2 style={{ fontSize: "1.3rem" }}>Delivery details</h2>
        <p style={{ whiteSpace: "pre-line" }}>{settings.deliveryInstructions || "The family will share delivery details with you by email closer to the date."}</p>
        {settings.dietaryNotes && <p><strong>Dietary notes:</strong> {settings.dietaryNotes}</p>}
        {reservation.mealNote && <p><strong>You&apos;re bringing:</strong> {reservation.mealNote}</p>}
        <CancelReservation token={token} />
      </div>
    </PageShell>
  );
}

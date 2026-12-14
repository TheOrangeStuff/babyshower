import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { findByManageToken } from "@/modules/updates/service";
import { PreferencesForm } from "./preferences-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Email preferences", referrer: "no-referrer" };

export default async function ManagePreferencesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sub = await findByManageToken(token);
  if (!sub) notFound();
  return (
    <PageShell title="Email preferences" subtitle={sub.email}>
      <div className="card">
        <PreferencesForm token={token} initial={{ familyUpdates: sub.familyUpdates, mealTrainUpdates: sub.mealTrainUpdates }} />
      </div>
    </PageShell>
  );
}

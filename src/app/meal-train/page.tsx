import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { formatDate } from "@/modules/event/readiness";
import { listUpcomingSlots } from "@/modules/meal-train/service";
import { getHomepageConfig, getMealTrainSettings, getSiteSettings } from "@/modules/site/settings";
import { InterestForm, ReserveForm } from "./forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Meal Train" };

export default async function MealTrainPage() {
  const site = await getSiteSettings();
  if (!(await getHomepageConfig(site.activeMode)).showMealTrain) notFound();
  const settings = await getMealTrainSettings();

  if (!site.mealTrainActive) {
    return (
      <PageShell title="Meal Train" subtitle="A little love after arrival">
        <div className="card">
          <p>After the baby arrives, we&apos;ll organise home-cooked meals for the new family. Leave your details and we&apos;ll email you when delivery dates open. No RSVP needed.</p>
          <InterestForm />
        </div>
      </PageShell>
    );
  }

  const slots = (await listUpcomingSlots()).map((s) => ({
    id: s.id,
    label: formatDate(s.date, { month: "short", day: "numeric" }),
    weekday: formatDate(s.date, { weekday: "short" }),
    note: s.note,
    taken: s.taken,
  }));
  return (
    <PageShell title="Meal Train" subtitle="A little love after arrival">
      <div className="card">
        <p>{settings.intro}</p>
        {settings.dietaryNotes && <p><strong>Dietary notes:</strong> {settings.dietaryNotes}</p>}
        {slots.length === 0 ? <p className="notice">Delivery dates will be posted soon.</p> : <ReserveForm slots={slots} />}
      </div>
    </PageShell>
  );
}

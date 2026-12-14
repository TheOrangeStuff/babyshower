import Link from "next/link";
import { GiftIcon, HeartHandsIcon, LockIcon } from "@/components/icons";
import { isProduction } from "@/lib/env";
import { missingEventFields } from "@/modules/event/readiness";
import { ctaHref } from "@/modules/homepage/defaults";
import { rsvpAvailability } from "@/modules/rsvp/service";
import { getEventSettings, getFamilyProfile, getHomepageConfig, getSiteSettings } from "@/modules/site/settings";
import { getTheme } from "@/themes";
import { EventDetails } from "./_home/event-details";
import { Hero } from "./_home/hero";
import { RsvpSection } from "./_home/rsvp-section";
import { UpdatesSection } from "./_home/updates-section";
import { SiteFooter } from "./_home/footer";

export const dynamic = "force-dynamic";

/**
 * One layout for every lifecycle mode. The active mode's configuration decides
 * the hero content, the primary action and which modules appear.
 */
export default async function HomePage() {
  const [site, event, family] = await Promise.all([getSiteSettings(), getEventSettings(), getFamilyProfile()]);
  const config = await getHomepageConfig(site.activeMode);
  const theme = getTheme(site.themeId);
  const Mascot = theme.Mascot;

  const isInvitation = site.activeMode === "BEFORE_SHOWER";
  // In production, event logistics appear only after an admin confirms them.
  const eventReady = event.confirmed && missingEventFields(event).length === 0;
  const showDetails = config.showEventDetails && (!isProduction || eventReady);
  const rsvp = await rsvpAvailability();
  const rsvpOpen = config.showRsvp && rsvp.open && (!isProduction || eventReady);
  const rsvpIsPrimary = config.ctaTarget === "RSVP";

  const secondary = {
    registry: config.showRegistry && config.ctaTarget !== "REGISTRY",
    mealTrain: config.showMealTrain && config.ctaTarget !== "MEAL_TRAIN",
  };

  return (
    <>
      <div id="top" />
      <Hero
        theme={theme}
        eyebrow={config.eyebrow}
        heading={config.heading}
        showHonorees={config.showHonorees}
        honorees={family.parentsNames}
        message={config.message}
        featuredImageId={config.featuredImageId}
        invitationStyle={isInvitation}
      />
      <main id="main" className="page">
        {showDetails && <EventDetails event={event} showDeadline={config.showRsvp} />}
        {isInvitation && config.showEventDetails && !showDetails && (
          <p className="notice section">Event details are coming soon.</p>
        )}

        <div className="section">
          {rsvpIsPrimary ? (
            rsvpOpen ? (
              <RsvpSection label={config.ctaLabel} parents={family.parentsNames} links={{ registry: config.showRegistry, mealTrain: config.showMealTrain }} />
            ) : config.showRsvp ? (
              <p className="notice">{rsvp.open ? "RSVPs will open soon." : rsvp.reason}</p>
            ) : null
          ) : (
            <a className="btn btn--primary btn--hero" href={ctaHref(config.ctaTarget, config.ctaUrl)}>{config.ctaLabel}</a>
          )}
        </div>

        {(secondary.registry || secondary.mealTrain) && (
          <nav className="section action-grid" aria-label="More ways to celebrate">
            {secondary.registry && (
              <Link href="/registry" className="card action-card">
                <span className="action-card__icon"><GiftIcon /></span>
                <h2 className="action-card__title">Gift Registry</h2>
                <p className="action-card__subtitle">A few little wishes</p>
                <span className="action-card__cta">View registry</span>
              </Link>
            )}
            {secondary.mealTrain && (
              <Link href="/meal-train" className="card action-card">
                <span className="action-card__icon"><HeartHandsIcon /></span>
                <h2 className="action-card__title">Meal Train</h2>
                <p className="action-card__subtitle">A little love after arrival</p>
                <span className="action-card__cta">{site.mealTrainActive ? "Choose a date" : "Offer to help"}</span>
              </Link>
            )}
          </nav>
        )}

        {config.showFamilyLink && config.ctaTarget !== "FAMILY" && (
          <div className="section">
            <Link href="/family" className="card action-card" style={{ minHeight: 0 }}>
              <span className="action-card__icon"><LockIcon /></span>
              <h2 className="action-card__title">Family album</h2>
              <p className="action-card__subtitle">Private announcements and photos for family</p>
              <span className="action-card__cta">Sign in</span>
            </Link>
          </div>
        )}

        {config.showUpdates && (
          <div className="section">
            <UpdatesSection mascot={<Mascot className="updates__mascot" />} />
          </div>
        )}
      </main>
      <SiteFooter parents={family.parentsNames} />
    </>
  );
}

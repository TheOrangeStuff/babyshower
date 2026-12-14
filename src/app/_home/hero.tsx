import type { ThemeDefinition } from "@/themes";
import { mediaUrl } from "@/modules/media/service";

export function Hero({ theme, eyebrow, heading, showHonorees, honorees, message, featuredImageId, invitationStyle }: {
  theme: ThemeDefinition;
  eyebrow: string;
  heading: string;
  showHonorees: boolean;
  honorees: string;
  message: string;
  featuredImageId: string | null;
  /** Short all-caps line (invitation) vs. a longer prose message (thank-you, announcement). */
  invitationStyle: boolean;
}) {
  const Art = theme.HeroArt;
  return (
    <header className="hero">
      <Art />
      <div className="hero__inner">
        {eyebrow && <p className="hero__eyebrow">{eyebrow}</p>}
        <h1 className="hero__heading">{heading}</h1>
        {showHonorees && (
          <>
            <p className="hero__honor">In honor of</p>
            <p className="hero__honorees">{honorees}</p>
          </>
        )}
        {message && <p className={invitationStyle ? "hero__message" : "hero__message hero__message--prose"}>{message}</p>}
        {featuredImageId && (
          // eslint-disable-next-line @next/next/no-img-element -- served from our own media route
          <img className="hero__image" src={mediaUrl(featuredImageId)} alt="" width={360} height={360} fetchPriority="high" />
        )}
      </div>
    </header>
  );
}

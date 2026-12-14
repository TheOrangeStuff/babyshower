import type { ComponentType } from "react";

/** Colors and fonts used by email templates (email clients cannot read CSS variables). */
export type EmailTheme = {
  pageBackground: string;
  cardBackground: string;
  headerBackground: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  accent: string;
  scriptFont: string;
  serifFont: string;
  bodyFont: string;
  /** Optional web-font stylesheet; clients that support it (e.g. Apple Mail) use the theme fonts, others fall back. */
  fontsHref?: string;
  /** Name shown in the email header, e.g. "Bottle Service". */
  wordmark: string;
};

export type ThemeDefinition = {
  id: string;
  name: string;
  /** Class names that attach the theme's fonts (CSS variables) to <html>. */
  fontClassName: string;
  /** Decorative artwork behind the hero. Must be aria-hidden. */
  HeroArt: ComponentType;
  /** Small mascot shown next to the family updates section. Must be aria-hidden. */
  Mascot: ComponentType<{ className?: string }>;
  email: EmailTheme;
};

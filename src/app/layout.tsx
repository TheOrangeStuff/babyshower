import type { Metadata, Viewport } from "next";
import { getTheme } from "@/themes";
import { getFamilyProfile, getSiteSettings } from "@/modules/site/settings";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [site, family] = await Promise.all([getSiteSettings(), getFamilyProfile()]);
  const theme = getTheme(site.themeId);
  return {
    title: { default: theme.name, template: `%s · ${theme.name}` },
    description: `In honor of ${family.parentsNames}`,
    // A private family site: keep it out of search engines.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fdf1f1" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteSettings();
  const theme = getTheme(site.themeId);
  return (
    <html lang="en" data-theme={theme.id} className={theme.fontClassName}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}

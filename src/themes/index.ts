import { bottleServiceTheme } from "./bottle-service";
import type { ThemeDefinition } from "./types";

/**
 * Theme registry. To add a theme: create src/themes/<id>/ with theme.css
 * (scoped to html[data-theme="<id>"]), artwork and an index.ts, then register it here.
 * No feature module imports a theme directly.
 */
export const themes: Record<string, ThemeDefinition> = {
  [bottleServiceTheme.id]: bottleServiceTheme,
};

export const defaultThemeId = bottleServiceTheme.id;

export function getTheme(id: string | null | undefined): ThemeDefinition {
  return (id && themes[id]) || themes[defaultThemeId];
}

export type { ThemeDefinition } from "./types";

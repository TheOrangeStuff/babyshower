import "./theme.css";
import type { ThemeDefinition } from "../types";
import { BottleServiceHeroArt, PlushDino } from "./art";
import { bottleServiceEmail } from "./email";
import { sansFont, scriptFont, serifFont } from "./fonts";

export const bottleServiceTheme: ThemeDefinition = {
  id: "bottle-service",
  name: "Bottle Service",
  fontClassName: [scriptFont.variable, serifFont.variable, sansFont.variable].join(" "),
  HeroArt: BottleServiceHeroArt,
  Mascot: PlushDino,
  email: bottleServiceEmail,
};

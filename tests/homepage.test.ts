import { describe, expect, it } from "vitest";
import { ctaHref, MODE_DEFAULTS, MODES } from "@/modules/homepage/defaults";

describe("lifecycle defaults", () => {
  it("has a preset for every mode", () => {
    expect(MODES.map((m) => m.value).sort()).toEqual(Object.keys(MODE_DEFAULTS).sort());
  });
  it("mode A is the invitation with RSVP first", () => {
    const a = MODE_DEFAULTS.BEFORE_SHOWER;
    expect(a.heading).toBe("Bottle Service");
    expect(a.ctaTarget).toBe("RSVP");
    expect(a.showRsvp && a.showRegistry && a.showMealTrain && a.showUpdates && a.showEventDetails).toBe(true);
  });
  it("mode B hides RSVP and promotes the meal train", () => {
    expect(MODE_DEFAULTS.AFTER_SHOWER.showRsvp).toBe(false);
    expect(MODE_DEFAULTS.AFTER_SHOWER.ctaTarget).toBe("MEAL_TRAIN");
    expect(MODE_DEFAULTS.AFTER_SHOWER.showUpdates).toBe(true);
  });
  it("mode C promotes the meal train, links the family area and hides the registry", () => {
    const c = MODE_DEFAULTS.AFTER_ARRIVAL;
    expect(c.ctaTarget).toBe("MEAL_TRAIN");
    expect(c.showFamilyLink).toBe(true);
    expect(c.showRegistry).toBe(false);
    expect(c.showHonorees).toBe(false);
  });
  it("resolves CTA destinations", () => {
    expect(ctaHref("RSVP", null)).toBe("#rsvp");
    expect(ctaHref("MEAL_TRAIN", null)).toBe("/meal-train");
    expect(ctaHref("CUSTOM", "https://x.test")).toBe("https://x.test");
  });
});

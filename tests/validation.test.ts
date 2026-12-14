import { describe, expect, it } from "vitest";
import { rsvpSchema } from "@/modules/rsvp/validation";
import { subscribeSchema } from "@/modules/updates/validation";

const base = { name: "Ada", email: "ADA@Example.com ", attendance: "ATTENDING", partySize: "2", message: "", familyUpdates: false, mealTrainUpdates: false };

describe("RSVP validation", () => {
  it("normalises email and keeps party size when attending", () => {
    const r = rsvpSchema.parse(base);
    expect(r.email).toBe("ada@example.com");
    expect(r.partySize).toBe(2);
    expect(r.message).toBeNull();
  });
  it("requires a party size when attending", () => {
    expect(rsvpSchema.safeParse({ ...base, partySize: "0" }).success).toBe(false);
  });
  it("zeroes party size when declining", () => {
    expect(rsvpSchema.parse({ ...base, attendance: "DECLINED", partySize: "4" }).partySize).toBe(0);
  });
  it("requires an attendance answer", () => {
    expect(rsvpSchema.safeParse({ ...base, attendance: undefined }).success).toBe(false);
  });
});

describe("subscription validation", () => {
  it("requires at least one kind of update", () => {
    expect(subscribeSchema.safeParse({ email: "a@b.co", familyUpdates: false, mealTrainUpdates: false }).success).toBe(false);
    expect(subscribeSchema.safeParse({ email: "a@b.co", familyUpdates: true, mealTrainUpdates: false }).success).toBe(true);
  });
});

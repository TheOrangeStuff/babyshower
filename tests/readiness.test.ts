import { describe, expect, it } from "vitest";
import { directionsHref, formatDate, missingEventFields, rsvpDeadlinePassed } from "@/modules/event/readiness";

const complete = {
  eventDate: new Date("2027-03-06T00:00:00Z"),
  timeText: "2:00 – 5:00 PM",
  locationName: "Venue",
  locationAddress: "1 Main St",
  rsvpDeadline: new Date("2027-02-20T00:00:00Z"),
};

describe("event readiness", () => {
  it("lists every missing required field", () => {
    expect(missingEventFields({ eventDate: null, timeText: " ", locationName: null, locationAddress: null, rsvpDeadline: null })).toEqual([
      "Event date", "Event time", "Venue name", "Venue address", "RSVP deadline",
    ]);
  });
  it("is ready when everything is present", () => {
    expect(missingEventFields(complete)).toEqual([]);
  });
  it("formats date-only values without shifting the day", () => {
    expect(formatDate(complete.eventDate)).toBe("Saturday, March 6, 2027");
  });
  it("builds a maps link from the address unless one is given", () => {
    expect(directionsHref("1 Main St", null)).toContain("query=1%20Main%20St");
    expect(directionsHref("1 Main St", "https://maps.example/x")).toBe("https://maps.example/x");
    expect(directionsHref(null, null)).toBeNull();
  });
  it("closes RSVPs only after the deadline day ends in the event time zone", () => {
    const deadline = new Date("2027-02-20T00:00:00Z");
    expect(rsvpDeadlinePassed(deadline, "America/Chicago", new Date("2027-02-21T05:00:00Z"))).toBe(false); // 11pm on the 20th in Chicago
    expect(rsvpDeadlinePassed(deadline, "America/Chicago", new Date("2027-02-21T07:00:00Z"))).toBe(true);
    expect(rsvpDeadlinePassed(null, "America/Chicago")).toBe(false);
  });
});

/** Event details that must be confirmed before the site is published in production. */
export type EventFields = {
  eventDate: Date | null;
  timeText: string | null;
  locationName: string | null;
  locationAddress: string | null;
  rsvpDeadline: Date | null;
};

export const REQUIRED_EVENT_FIELDS: { key: keyof EventFields; label: string }[] = [
  { key: "eventDate", label: "Event date" },
  { key: "timeText", label: "Event time" },
  { key: "locationName", label: "Venue name" },
  { key: "locationAddress", label: "Venue address" },
  { key: "rsvpDeadline", label: "RSVP deadline" },
];

export function missingEventFields(e: EventFields): string[] {
  return REQUIRED_EVENT_FIELDS.filter(({ key }) => {
    const v = e[key];
    return v === null || v === undefined || (typeof v === "string" && v.trim() === "");
  }).map((f) => f.label);
}

export function directionsHref(address: string | null, explicit: string | null): string | null {
  if (explicit) return explicit;
  if (!address) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Date-only values are stored at UTC midnight; format them in UTC so the day never shifts. */
export function formatDate(d: Date, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(d);
}

/** True once the RSVP deadline day has fully passed in the event's time zone. */
export function rsvpDeadlinePassed(deadline: Date | null, timezone: string, now = new Date()): boolean {
  if (!deadline) return false;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return today > deadline.toISOString().slice(0, 10);
}

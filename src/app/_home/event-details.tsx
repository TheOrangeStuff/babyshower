import { CalendarIcon, ClockIcon, PinIcon } from "@/components/icons";
import { directionsHref, formatDate } from "@/modules/event/readiness";

type Event = {
  eventDate: Date | null; timeText: string | null; locationName: string | null;
  locationAddress: string | null; directionsUrl: string | null; rsvpDeadline: Date | null;
};

function Placeholder({ label }: { label: string }) {
  return <span className="placeholder">Placeholder: {label}</span>;
}

/** Event logistics. Missing values render as labelled placeholders (development only; production hides unconfirmed details). */
export function EventDetails({ event, showDeadline }: { event: Event; showDeadline: boolean }) {
  const directions = directionsHref(event.locationAddress, event.directionsUrl);
  return (
    <section className="details" aria-labelledby="details-title">
      <h2 id="details-title" className="visually-hidden">Event details</h2>
      <dl>
        <div className="details__row">
          <CalendarIcon />
          <div><dt>Date</dt><dd>{event.eventDate ? formatDate(event.eventDate) : <Placeholder label="event date" />}</dd></div>
        </div>
        <div className="details__row">
          <ClockIcon />
          <div><dt>Time</dt><dd>{event.timeText || <Placeholder label="event time" />}</dd></div>
        </div>
        <div className="details__row">
          <PinIcon />
          <div>
            <dt>Location</dt>
            <dd>
              {event.locationName || <Placeholder label="venue name" />}
              <br />
              <span style={{ fontSize: "1rem" }}>{event.locationAddress || <Placeholder label="venue address" />}</span>
            </dd>
            {directions && (
              <a className="details__link" href={directions} target="_blank" rel="noopener noreferrer">
                Get directions<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </dl>
      {showDeadline && (
        <p className="details__deadline">
          Kindly reply by{" "}
          <strong>{event.rsvpDeadline ? formatDate(event.rsvpDeadline, { month: "long", day: "numeric", year: "numeric" }) : <Placeholder label="RSVP deadline" />}</strong>
        </p>
      )}
    </section>
  );
}

# Handoff: information and decisions needed before launch

The app runs end to end with development placeholders. These items are needed
before it can be published. Nothing below was invented: every gap is shown in
development as a labelled placeholder, and in production the related section
stays hidden until it is filled in.

## Event details (Admin → Event & family)

- [ ] Event date
- [ ] Event time (as guests should read it, e.g. "2:00 – 5:00 PM")
- [ ] Venue name
- [ ] Venue address (a Google Maps directions link is generated from it, or paste your own)
- [ ] RSVP deadline
- [ ] Event time zone (defaults to America/Chicago; please confirm)
- [ ] Tick "These details are confirmed" once all of the above are right

## Content and assets

- [ ] **Original invitation artwork.** Not supplied, so the hero recreates the look
      with code-drawn artwork (blush watercolor wash, hanging disco balls,
      champagne-gold accents, burgundy script). If you send the artwork, the
      watercolor and disco-ball elements can be traced from it, or exported as
      an optimised background. Invitation text stays as accessible HTML either way.
- [ ] Confirm the script font. Great Vibes is used as a stand-in for the
      invitation's burgundy script; send the font name if it's known.
- [ ] Registry links (Admin → Registry). None are configured.
- [ ] Meal train delivery instructions, dietary notes and delivery dates
      (Admin → Meal train). Only shown to volunteers after they reserve.
- [ ] Wording for mode B (thank-you) and mode C (birth announcement). Suggested
      drafts are in place; the family should approve them before switching modes.
- [ ] Family album members: the email addresses allowed to see private
      announcements and photos (Admin → Family album).
- [ ] Optional: the pink plush dinosaur is an original illustration. Swap in a
      photo or drawing of the real plush if there is one.

## Production configuration

- [ ] Hosting (e.g. Vercel) and a managed Postgres database (`DATABASE_URL`).
      Run `npm run db:deploy` and `npm run db:seed` on first deploy.
- [ ] `SITE_URL`: the public address, used in email links.
- [ ] `ADMIN_PASSWORD`: 12+ characters (admin sign-in is refused in production otherwise).
- [ ] `SESSION_SECRET`: 32+ random characters.
- [ ] Email: a [Resend](https://resend.com) API key (`RESEND_API_KEY`) and a
      verified sender address on your own domain (`EMAIL_FROM`). Until then,
      emails are only logged.
- [ ] Domain name and the QR code that will point to it.

## Known limits and next steps

- Uploaded images are stored in Postgres, which is fine for a family site with
  a modest number of photos. Move to object storage if the album grows large.
- One shared admin password; individual admin accounts can be added later.
- No rate limiting beyond a honeypot field and a short delay on admin sign-in.
  Add host-level rate limiting (e.g. Vercel firewall) if spam appears.
- A guest who RSVPs twice creates two rows; the admin list flags duplicates.

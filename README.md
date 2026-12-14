# Bottle Service

A personal digital invitation that grows into a private family support portal:
invitation and RSVP first, then a thank-you page and meal train, then a birth
announcement and a private family album.

Built as a Next.js modular monolith with Postgres (Prisma), server actions and
themed transactional email.

## Running locally

```bash
cp .env.example .env          # then edit the values
npm install
npx prisma migrate dev        # creates the schema
npm run db:seed               # default settings and lifecycle presets
npm run dev                   # http://localhost:3000, admin at /admin
```

Without `RESEND_API_KEY`, emails are not sent; they appear in **Admin → Email log**
with a full preview.

```bash
npm test          # unit tests (vitest)
npm run lint
npm run typecheck
```

## How it is organised

| Concern | Where |
| --- | --- |
| Visual theme (colors, fonts, artwork, email styling) | `src/themes/<id>/` and the registry in `src/themes/index.ts` |
| Event information | `EventSettings` model · `src/modules/event` |
| Family information | `FamilyProfile` model |
| Homepage content per lifecycle mode | `HomepageModeConfig` model · `src/modules/homepage` |
| Feature visibility | `show*` flags on `HomepageModeConfig` |
| Features | `src/modules/{rsvp,registry,meal-train,updates,family,email,media}` |
| Pages | `src/app` (`/`, `/registry`, `/meal-train`, `/family`, `/admin/...`) |

The homepage (`src/app/page.tsx`) is a single layout. The active lifecycle mode
picks a `HomepageModeConfig` row, which supplies the hero wording, primary button
and visible sections. Admins switch modes and edit each mode's content in
**Admin → Homepage**; **Reset to defaults** restores the presets in
`src/modules/homepage/defaults.ts`.

### Adding a theme

1. Copy `src/themes/bottle-service/` to `src/themes/<new-id>/`.
2. Change the CSS custom properties in `theme.css` (scoped to `html[data-theme="<new-id>"]`),
   the fonts, the artwork components and the email colors.
3. Register it in `src/themes/index.ts`, then pick it in **Admin → Event & family**.

No feature module imports a theme directly, so RSVP, registry, meal train, email
and subscription logic do not change.

## Security model

- **Admin**: one shared password (`ADMIN_PASSWORD`), HMAC-signed httpOnly cookie.
  Every admin page and server action calls `requireAdmin()`; the layout check is
  not relied on alone.
- **Private family content**: announcements and photos are only returned by
  `/family` and `/media/[id]` after a server-side check for a family-member or
  admin session. Family members are added by admins and sign in with a one-time
  emailed link (30 minutes). Hiding a homepage section never controls access.
- **Guests** need no account. RSVP, meal-train and subscription management use
  random links; only SHA-256 hashes of those tokens are stored.
- Subscriptions are double opt-in; an existing subscriber's preferences can't be
  changed by someone else typing their email.
- Nothing is time-triggered: modes, the meal train and announcements change only
  when an admin acts.
- In production, event details and RSVP appear only after an admin marks the
  event details as confirmed (all required fields filled in).

See [docs/HANDOFF.md](docs/HANDOFF.md) for what's still needed before launch.

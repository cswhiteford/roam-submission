# Solution walkthrough

## Start here

- `backend/src/app.ts` — the whole API surface in one place (route mounting, middleware order).
- `backend/src/routes/bookings.ts` — the most interesting business logic: date-overlap detection and price calculation, shared between the availability check and the actual booking creation so the two can't disagree.
- `frontend/src/pages/StayDetail.tsx` + `frontend/src/components/BookingWidget.tsx` — the core user flow: browse → view details → pick dates with live availability feedback → checkout.
- `frontend/src/pages/Checkout.tsx` — the three-step mocked checkout, ending in `BookingTicket.tsx`, the boarding-pass-styled confirmation.
- `README.md` — architecture decisions and every tradeoff/simplification spelled out.

## Key decisions, in the order they mattered most

**1. Availability is derived, not stored.** There's no separate "inventory calendar" table. A date range is available if no existing `confirmed` booking overlaps it — checked with one indexed query (`backend/src/routes/bookings.ts::hasOverlap`). This is the single piece of logic the whole booking flow depends on being correct, so it's the most heavily tested part of the backend (overlap, adjacency, guest limits, invalid dates — `backend/tests/bookings.test.ts`).

**2. The availability endpoint exists specifically so the frontend can't lie to the user.** `GET /stays/:id/availability` runs the exact same overlap check as `POST /bookings`. When the booking widget shows "$354 · available" as you pick dates, that's a real server-side check, not a client-side estimate — so by the time someone reaches checkout, the booking is very unlikely to fail. This wasn't in the assessment's minimum API list; I added it because "display pricing and availability" as a live, trustworthy signal felt more valuable than a static price tag.

**3. Auth is real but optional everywhere it touches guest-facing flows.** Reviews and bookings both accept an optional bearer token (`optionalAuth` middleware) — logged-in users get auto-filled name/email and see their trips under "My Trips"; anonymous users can still review or book by typing a name. I didn't want auth to become a wall between a visitor and the two things the brief actually asks for (reviews, bookings).

**4. Payment is mocked at the API, honestly.** The checkout UI collects card-shaped input and simulates a delay; `POST /bookings` never calls a payment provider — it's a direct insert with a code comment marking where a real charge would go. I didn't try to make this look more real than it is.

**5. The design is a deliberate departure from a generic template.** Instead of a standard SaaS-dashboard look, I built around a travel-journal/departure-board motif: monospace type for prices and dates (ticket/schedule feel), a rotated "passport stamp" badge for ratings instead of plain stars, and a boarding-pass-styled confirmation screen as the payoff moment at the end of checkout. The intent was to make a scoped demo memorable rather than technically complete but forgettable.

## Where I'd focus review attention

- **`backend/src/routes/bookings.ts`** for the overlap/pricing logic — this is the part most likely to have a subtle bug if I got the date-comparison boundary wrong (I tested adjacency explicitly — a booking ending exactly when another starts — to make sure it's not falsely rejected).
- **`backend/tests/`** — I'd rather you spot-check whether the tests actually exercise meaningful edge cases than just see that they pass.
- **The README's "Tradeoffs" section** — it's meant to be read, not skipped. It names real gaps (no pagination, no cancellation flow, no image upload) rather than only listing things that make the project look more finished than it is.

## Honest limitations

- SQLite + a Render disk works for this scope but won't survive horizontal scaling — it's a single-file database on a single instance.
- There's no CI-triggered deploy — CI runs lint/typecheck/test/build on every push, but deploying to Render/Vercel is currently manual (both platforms can auto-deploy on push once connected, I just didn't wire that up as part of this submission).
- Test coverage is intentionally "a few meaningful tests" per the brief, not exhaustive — I prioritized the booking-overlap logic and auth flow over broad coverage of every component.

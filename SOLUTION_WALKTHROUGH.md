# Solution walkthrough

## Start here

`backend/src/app.ts` is the whole API surface in one place: route mounting, middleware order.

`backend/src/routes/bookings.ts` has the most interesting business logic: date overlap detection and price calculation, shared between the availability check and the actual booking creation so the two can't disagree.

`frontend/src/pages/StayDetail.tsx` together with `frontend/src/components/BookingWidget.tsx` covers the core user flow: browse, view details, pick dates with live availability feedback, checkout.

`frontend/src/pages/Checkout.tsx` is the three-step mocked checkout, ending in `BookingTicket.tsx`, the boarding-pass-styled confirmation.

`README.md` has the architecture decisions and every tradeoff and simplification spelled out, including a plain list of what I'd fix first.

## Key decisions, in the order they mattered most

**1. Availability is derived, not stored.** There's no separate inventory calendar table. A date range is available if no existing confirmed booking overlaps it, checked with one query (`backend/src/routes/bookings.ts`, `hasOverlap`). This is the single piece of logic the whole booking flow depends on being correct, so it's the most heavily tested part of the backend: overlap, adjacency, guest limits, invalid payloads, all in `backend/tests/bookings.test.ts`.

**2. The availability endpoint exists specifically so the frontend can't lie to the user.** `GET /stays/:id/availability` runs the exact same overlap check as `POST /bookings`. When the booking widget shows a price and an availability status as you pick dates, that's a real server-side check, not a client-side estimate, so by the time someone reaches checkout the booking is very unlikely to fail. This wasn't in the assessment's minimum API list. I added it because pricing and availability as a live, trustworthy signal felt more valuable than a static price tag.

**3. Auth is real but optional everywhere it touches guest-facing flows.** Reviews and bookings both accept an optional bearer token through an `optionalAuth` middleware. Logged-in users get auto-filled name and email and see their trips under My Trips. Anonymous users can still review or book by typing a name. I didn't want auth to become a wall between a visitor and the two things the brief actually asks for.

**4. Payment is mocked at the API, honestly.** The checkout UI collects card-shaped input and simulates a delay. `POST /bookings` never calls a payment provider. It's a direct insert with a code comment marking where a real charge would go. I didn't try to make this look more real than it is.

**5. The design is a deliberate departure from a generic template.** Instead of a standard SaaS dashboard look, I built around a travel-journal and departure-board motif: monospace type for prices and dates, a rotated passport-stamp badge for ratings instead of plain stars, and a boarding-pass-styled confirmation screen as the payoff moment at the end of checkout. The intent was to make a scoped demo memorable rather than technically complete but forgettable.

## Where I'd focus review attention

`backend/src/routes/bookings.ts` for the overlap and pricing logic. This is the part most likely to have a subtle bug if I got the date-comparison boundary wrong. I tested adjacency explicitly, a booking ending exactly when another starts, to make sure it's not falsely rejected.

`backend/tests/` in general. I'd rather you spot-check whether the tests actually exercise meaningful edge cases than just see that they pass.

The README's "What I would revisit first" section. It names five specific, real gaps directly: an insecure fallback on the JWT secret, date validation that doesn't check calendar validity or reject past dates server side, no rate limiting on auth, a cleanup bug in the checkout timer, and a plain radio-button rating input instead of a star control. I'd want a reviewer to see that list before assuming any of those things were simply missed rather than known.

## Honest limitations

SQLite works for this scope, but a real deployment on a platform without a persistent disk would lose data on every restart. That's a genuine production limitation of the choice, not just a demo shortcut.

This submission is not deployed. CI runs lint, typecheck, test, and build on every push, but there's no live environment attached to this specific repo.

Test coverage is intentionally a few meaningful tests per the brief, not exhaustive. I prioritized the booking overlap logic and the auth flow over broad shallow coverage of every component.

# Roam — Travel Booking (Frontend Assessment)

A small, full-stack stay-booking app. Search stays, view details and reviews, and complete a mocked checkout that produces a real, persisted booking.

This submission is not deployed separately. Run it locally using the setup steps below.

---

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS, React Router, TanStack Query |
| Backend | Node + Express + TypeScript |
| Database | SQLite (`better-sqlite3`) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Testing | Vitest (both packages), React Testing Library, Supertest |
| CI | GitHub Actions (lint, typecheck, test, build for both packages) |

Monorepo layout:

```
roam/
├── backend/        # Express API + SQLite
├── frontend/        # React app
├── render.yaml       # backend deploy config
└── .github/workflows/ci.yml
```

---

## Setup

Requires Node 20+.

```bash
git clone <repo-url>
cd roam

# Backend
cd backend
cp .env.example .env
npm install
npm run seed      # creates travel.db and seeds 16 stays + reviews
npm run dev        # http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The frontend defaults to `http://localhost:4000` for the API. To point it elsewhere, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

### Available scripts

Run from `backend/` or `frontend/`:

| Script | Does |
|---|---|
| `npm run dev` | Start in dev mode with hot reload |
| `npm run build` | Type-checked production build |
| `npm run test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run seed` (backend only) | Seed the database with mock stays/reviews. Idempotent, no-ops if data already exists. |

---

## API

| Method | Route | Notes |
|---|---|---|
| GET | `/stays` | Supports `?city=&minPrice=&maxPrice=&guests=` |
| GET | `/stays/:id` | Includes computed `rating_avg` and `review_count` |
| GET | `/stays/:id/reviews` | |
| POST | `/stays/:id/reviews` | Anonymous (name field) or authenticated |
| GET | `/stays/:id/availability?checkIn=&checkOut=` | Returns `available`, `nights`, `totalPrice`. Powers the live availability check as the user picks dates. |
| POST | `/bookings` | Validates guest count, date range, and date overlap against existing bookings before confirming |
| GET | `/bookings/mine` | Requires auth |
| POST | `/auth/register`, `/auth/login`, GET `/auth/me` | JWT issued on register/login |

Availability got its own endpoint beyond the assessment's minimum list. It powers the live price and availability preview as you pick dates on the stay page, and it runs the same overlap check that `POST /bookings` uses server side, so the UI can't promise something the API won't actually confirm.

---

## Architecture decisions

**Booking is the source of truth for availability.** There's no separate calendar or inventory table. A stay's availability for a date range is derived by checking for overlapping `confirmed` bookings at request time (`backend/src/routes/bookings.ts`). This is simpler to reason about and can't drift out of sync with actual bookings. The cost is an O(n) scan per check, which is fine at this scale and would need an index-backed range query or a dedicated availability table at real scale.

**SQLite over Postgres.** Chosen for the assessment's scope: zero external services to stand up, and `better-sqlite3`'s synchronous API keeps route handlers simple. No async/await ceremony for queries that are all sub-millisecond locally. The tradeoff is real: Render's free tier has no persistent disk, so a deployed instance's SQLite file resets on every restart, and this approach won't survive a multi-instance deployment without moving to Postgres.

**Real JWT auth, but reviews and bookings don't require it.** The brief doesn't ask for accounts. I added real auth (bcrypt and JWT, not mocked) and layered it in without making it a gate. Both `POST /stays/:id/reviews` and `POST /bookings` accept an optional bearer token. Logged-in users get their name auto-filled and the record linked to their account, but anonymous guests can still leave a review or book by typing a name, matching how most real booking sites handle guest checkout.

**Payment is mocked at the API boundary, not just the UI.** The checkout page collects card-shaped input with basic format validation and simulates a processing delay, but no payment provider is called. `POST /bookings` inserts the booking directly, with a comment in the code marking where a real charge would go. Integrating a real payment provider's test mode would have added setup friction (API keys, webhook handling) for a flow the brief explicitly allows to be mocked.

**Design direction.** Instead of a generic card-grid template, the UI leans into a travel-journal and departure-board motif. Monospace pricing and dates for a ticket or schedule feel, a passport-stamp badge for ratings instead of plain stars, and a boarding-pass-styled confirmation screen at the end of checkout. This was a deliberate choice to make the submission memorable rather than spec-compliant but generic.

**State management.** TanStack Query handles all server state (caching, loading and error states, invalidation on mutation) instead of Redux or manual `useEffect` fetching. Appropriate for an app that's almost entirely fetch-and-display, and it gets loading, error, and refetch semantics for free, which the assessment explicitly asks for.

---

## What I would revisit first

I'm listing these plainly rather than glossing over them, since a clear account of what's left is part of what's being asked for here.

1. **The JWT secret has an insecure fallback.** `backend/src/middleware/auth.ts` falls back to a hardcoded string if `JWT_SECRET` is unset, instead of refusing to start. This is the first thing I'd fix. It should fail fast at startup if the secret is missing.
2. **Booking dates are validated by regex only.** The current check just confirms the string looks like `YYYY-MM-DD`. It does not reject a nonexistent date like `2027-02-30`, and it does not reject a date in the past on the server. Only the frontend's date picker blocks past dates, and that's trivially bypassed with a direct API call.
3. **No rate limiting on `/auth/login` or `/auth/register`.** Both currently accept unlimited attempts, which allows brute forcing and email enumeration.
4. **The checkout page's mocked payment delay has a cleanup bug.** It uses a `setTimeout` to simulate a processing delay before creating the booking, and that timeout is never cancelled. Navigating away from the page during the delay can still create a booking the user never sees confirmed.
5. **The review rating input is still numbered radio buttons, 1 through 5, rather than a star-based control.** It works and is accessible, but a star picker with visible fill would read more naturally for a ratings interface.

None of these are things I ran out of understanding for. They're things I would fix or build next with more time, and I'd start with the first three given they're the ones with real security or correctness consequences.

---

## Other tradeoffs and simplifications

1. **No payment provider integration.** Explicitly allowed by the brief.
2. **No pagination on `/stays`.** Fine for 16 seeded stays. A real catalog would need cursor or offset pagination on the list endpoint.
3. **No image upload.** Stay photos are static seed URLs standing in for real property photos. There's no host-facing listing flow, since the brief is scoped to the guest-facing booking flow.
4. **Booking cancellation isn't implemented.** Bookings are created but not cancelable or editable from the UI. The `bookings.status` column exists specifically so this is a small addition later: a `PATCH /bookings/:id` route and a cancel button on My Trips.
5. **Review moderation is absent.** Anyone can post any review under any name. There's no reporting, editing, or deletion. Acceptable for a demo, not for production.
6. **Search is basic substring and range filtering,** not full-text or geo search. Appropriate for 16 stays. Would need a real search index at scale.
7. **Observability is minimal.** A single request-logging middleware in `backend/src/app.ts` logs method, path, status, and duration to stdout. No structured logging or APM integration.

---

## What I'd build next with more time

1. Fix the five items listed above under "What I would revisit first."
2. Booking management: cancel or modify from My Trips, using the `status` column that's already there.
3. A real date-range picker on the stay page instead of two native `<input type="date">` fields, with unavailable dates visibly blocked out.
4. Image galleries per stay instead of a single photo, with a lightbox.
5. A host-side flow for creating and editing listings, which would also make the amenities and pricing data feel less like fixed seed data.
6. Pagination and better search on `/stays` as the catalog grows past a page.
7. Structured logging (for example pino) and basic error tracking (for example Sentry).
8. Optimistic UI for review submission, so the review list doesn't wait on the full server round trip.
9. End to end tests (Playwright) covering the full search, book, and confirm flow.

---

## Testing

**Backend, 18 tests.** Booking creation and pricing math, overlap rejection, guest-limit validation, auth register and login and duplicate-email handling, review creation and validation, 404s for missing stays.

**Frontend, 10 tests.** `RatingStamp` display logic, `SearchBar` filter submission and its regression test for stale filter values, `StayCard` rendering and linking, `Checkout`'s guard against direct navigation without a booking draft and its summary rendering.

Run everything with `npm run test` in each of `backend/` and `frontend/`.

---

## Deploying

This submission isn't deployed. For reference, the intended path is described in `render.yaml` at the repo root (Render, free tier, no persistent disk, so the SQLite file resets on restart and the idempotent seed script re-runs on every boot) and a Vercel import of `frontend/` with `VITE_API_URL` pointed at the backend.

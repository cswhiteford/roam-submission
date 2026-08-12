# Roam — Travel Booking (Frontend Assessment)

A small, full-stack stay-booking app: search stays, view details and reviews, and complete a mocked checkout that produces a real, persisted booking.

**Live demo:** _add your deployed URLs here after deploying_
- Frontend: `https://roam-frontend.vercel.app`
- Backend: `https://roam-backend.onrender.com`

---

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS, React Router, TanStack Query |
| Backend | Node + Express + TypeScript |
| Database | SQLite (`better-sqlite3`) |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Testing | Vitest (both packages), React Testing Library, Supertest |
| CI | GitHub Actions (lint, typecheck, test, build — both packages) |
| Deploy | Vercel (frontend) + Render (backend, with a persistent disk for SQLite) |

Monorepo layout:

```
travel-booking-app/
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
cd travel-booking-app

# Backend
cd backend
cp .env.example .env
npm install
npm run seed      # creates travel.db and seeds 8 stays + reviews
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
| `npm run seed` (backend only) | Seed the database with mock stays/reviews (idempotent — no-ops if data already exists) |

---

## API

| Method | Route | Notes |
|---|---|---|
| GET | `/stays` | Supports `?city=&minPrice=&maxPrice=&guests=` |
| GET | `/stays/:id` | Includes computed `rating_avg` and `review_count` |
| GET | `/stays/:id/reviews` | |
| POST | `/stays/:id/reviews` | Anonymous (name field) or authenticated |
| GET | `/stays/:id/availability?checkIn=&checkOut=` | Returns `available`, `nights`, `totalPrice` — used for live availability checks as the user picks dates |
| POST | `/bookings` | Validates guest count, date range, and date-overlap against existing bookings before confirming |
| GET | `/bookings/mine` | Requires auth |
| POST | `/auth/register`, `/auth/login`, GET `/auth/me` | JWT issued on register/login |

Availability got its own endpoint beyond the assessment's minimum list — it's what powers the live "3 nights · $354" price preview as you pick dates on the stay page, and it's the same overlap check `POST /bookings` uses server-side, so the UI can't promise something the API won't actually confirm.

---

## Architecture decisions

**Booking = source of truth for availability.** Rather than a separate calendar/inventory table, a stay's availability for a date range is derived by checking for overlapping `confirmed` bookings at request time (`backend/src/routes/bookings.ts`). Simpler to reason about and impossible to let drift out of sync with actual bookings, at the cost of an O(n) scan per check — fine at this scale, would need an index-backed range query or a dedicated availability table at real scale.

**SQLite over Postgres.** Chosen per the assessment scope: zero external services to stand up, and `better-sqlite3`'s synchronous API keeps the route handlers simple (no async/await ceremony for what are all sub-millisecond queries locally). Tradeoff: needs a persistent disk in production (handled via `DATA_DIR` + Render disk in `render.yaml`) and won't survive a multi-instance deployment without moving to Postgres.

**Real JWT auth, but reviews and bookings don't require it.** The assessment brief doesn't ask for accounts. I added real auth (bcrypt + JWT, not mocked) because it was explicitly requested for this build, and layered it in without making it a gate: both `POST /stays/:id/reviews` and `POST /bookings` accept an optional bearer token — logged-in users get their name auto-filled and the record linked to their account, but anonymous guests can still leave a review or book by typing a name, which matches how most real booking sites behave for guest checkout.

**Payment is mocked at the API boundary, not just the UI.** The checkout page collects card-shaped input (with basic format validation) and simulates a processing delay, but no payment provider is called — `POST /bookings` inserts the booking directly, with a comment in the code marking exactly where a real charge would go. This was a deliberate simplification: integrating Stripe test mode would have added real setup friction (API keys, webhook handling) for a flow the brief explicitly says can be mocked.

**Design direction.** Rather than a generic card-grid template, the UI leans into a "travel-journal / departure-board" motif — monospace pricing and dates (ticket/schedule feel), a passport-stamp badge for ratings instead of plain stars, and a boarding-pass-styled confirmation screen at the end of checkout. This was a deliberate choice to make the submission memorable rather than a spec-compliant but generic booking UI.

**State management.** TanStack Query handles all server state (caching, loading/error states, invalidation on mutation) rather than Redux or manual `useEffect` fetching — appropriate for an app that's almost entirely "fetch and display remote data," and it gets loading/error/refetch semantics for free, which the assessment explicitly asks for.

---

## Tradeoffs & things I simplified

- **No payment provider integration** (see above) — explicitly allowed by the brief.
- **No pagination on `/stays`** — fine for 8 seeded stays; a real catalog would need cursor or offset pagination on the list endpoint.
- **No image upload** — stay photos are static seed URLs (picsum.photos placeholders standing in for real property photos); there's no host-facing "create a listing" flow, since the brief is scoped to the guest-facing booking flow.
- **Booking cancellation isn't implemented** — bookings are created but not cancelable/editable from the UI. `bookings.status` exists as a column specifically so this is a small addition later (a `PATCH /bookings/:id` route + a cancel button on My Trips).
- **Review moderation is absent** — anyone can post any review with any name; there's no reporting/editing/deletion. Acceptable for a demo, not for production.
- **SQLite + Render disk** rather than Postgres, for setup simplicity — noted above as a real production limitation, not just a demo shortcut.
- **Search is basic substring/range filtering**, not full-text or geo search — appropriate for 8 stays, would need a real search index (e.g. Postgres full-text or Elasticsearch/Meilisearch) at scale.
- **Observability is minimal** — a single request-logging middleware (`backend/src/app.ts`) logging method/path/status/duration to stdout. No structured logging or APM integration; noted as a "build next" item.

---

## What I'd build next with more time

1. **Booking management** — cancel/modify from My Trips, using the `status` column that's already there.
2. **A real date-range picker** on the stay page instead of two native `<input type="date">` fields, with unavailable dates visibly blocked out (would need a lightweight calendar library or a hand-rolled one fed by a range-availability endpoint).
3. **Image galleries per stay** instead of a single photo, with a lightbox.
4. **Host-side flow** — creating/editing listings, which would also make the amenities/pricing data feel less like fixed seed data.
5. **Pagination + better search** on `/stays` as the catalog grows past a page.
6. **Structured logging** (e.g. pino) and basic metrics/error tracking (e.g. Sentry) — flagged above as the main observability gap.
7. **Optimistic UI for review submission** — right now the review list waits for the server round-trip; an optimistic insert would feel snappier.
8. **E2E tests** (Playwright) covering the full search → book → confirm flow, complementing the unit/integration tests that exist today.

---

## Testing

- **Backend (18 tests):** booking creation and pricing math, overlap rejection, guest-limit and date validation, auth register/login/duplicate-email handling, review creation and validation, 404s for missing stays.
- **Frontend (9 tests):** `RatingStamp` display logic, `SearchBar` filter submission, `StayCard` rendering and linking, `Checkout`'s guard against direct navigation without a booking draft and its summary rendering.

Run everything: `npm run test` in each of `backend/` and `frontend/`.

---

## Deploying

**Backend (Render):** connect the repo, Render will read `render.yaml` at the root (Blueprint deploy). It provisions a persistent disk mounted at `/data` so the SQLite file survives restarts and redeploys, and runs the (idempotent) seed script on every boot.

**Frontend (Vercel):** import the repo, set the project's root directory to `frontend/`, and set `VITE_API_URL` to the deployed backend's URL in the Vercel project's environment variables.

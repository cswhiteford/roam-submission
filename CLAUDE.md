# CLAUDE.md

This file is auto-loaded by Claude Code at the start of every session in this repo. It's operational context for picking up the project, not a replacement for `README.md` (setup/architecture), `AI_USAGE.md`, or `SOLUTION_WALKTHROUGH.md` — read those too if you need the full picture; this file assumes them and stays focused on "what to know before touching code."

## What this is

**Roam** — a small full-stack travel booking app (search stays → view details/reviews → book with a mocked payment). Originally built as a take-home frontend assessment; scope was deliberately expanded (real DB, real auth, deployed) per explicit direction, not left implicit — see `README.md` → "Architecture decisions" for why each expansion happened.

Monorepo, npm workspaces:
```
backend/   Express + TypeScript + SQLite (better-sqlite3) + JWT auth
frontend/  React + TypeScript + Vite + Tailwind + TanStack Query + React Router
```

## Commands (run from repo root, or `--workspace=backend` / `--workspace=frontend`)

```bash
npm install                          # installs both workspaces
npm run dev:backend                  # http://localhost:4000
npm run dev:frontend                 # http://localhost:5173
npm run seed --workspace=backend     # (re)seed SQLite — idempotent, no-ops if data exists
npm run test --workspace=<pkg>       # vitest
npm run lint --workspace=<pkg>       # eslint
npm run typecheck --workspace=<pkg>  # tsc --noEmit
npm run build --workspace=<pkg>      # production build
```

**Before considering any change done:** run typecheck, lint, test, and build for whichever workspace(s) you touched. This project has been kept at zero lint errors and 100% passing tests throughout — don't regress that silently. CI (`.github/workflows/ci.yml`) runs all four for both workspaces on every push; treat it as the bar, not an afterthought.

## Current deployment status

- **Backend:** live on Render (free tier) at the URL in the repo owner's Render dashboard — check `render.yaml` for config. **No persistent disk** (free tier doesn't support one), so the SQLite file resets on redeploy/restart/inactivity spin-down. This is a known, documented tradeoff (see README → "Tradeoffs"), not a bug to silently "fix" by re-adding a disk block unless the user has explicitly upgraded the Render plan to Starter+.
- **Frontend:** being deployed to Vercel, root directory `frontend/`, requires `VITE_API_URL` env var pointing at the Render backend. Check `frontend/vercel.json`.
- Both platforms auto-deploy on push once connected — after this point, pushing to `main` should be sufficient to ship a change, no manual redeploy needed unless something's misconfigured.

## Decisions already made — don't relitigate without new information

These were explicit choices made interactively with the project owner, not defaults I picked unprompted. If you're tempted to "improve" one of these, check with the user first — the reasoning is in `README.md` → "Architecture decisions" and "Tradeoffs":

- **SQLite, not Postgres.** Deliberate, for setup simplicity at this scope.
- **Real JWT auth, but always optional on reviews/bookings.** Anonymous guests can still review/book by typing a name; auth isn't a gate.
- **Payment is mocked at the API boundary**, not just the UI — `POST /bookings` never calls a real payment provider, by design.
- **Monorepo with npm workspaces**, not separate repos.
- **No pagination, no image upload, no booking cancellation UI, no review moderation** — all explicitly out of scope for now, tracked in README → "What I'd build next."

## Known-fixed issues (context in case they resurface)

- **Search filter staleness (fixed in `66872e0`):** `SearchBar`'s guest/price inputs used to only read their initial value once via `useState`, never re-syncing when filters changed externally (e.g. via the "Clear filters" button). A leftover value from an earlier search could silently keep filtering later, unrelated searches. Fixed with a `useEffect` syncing inputs to `initialFilters`; regression test in `frontend/src/components/SearchBar.test.tsx`. If search results look wrong again, check this pattern hasn't regressed, and check for the same "controlled-but-not-resynced" shape elsewhere before assuming it's a backend query bug.
- **Render free-tier disk (fixed in `b86b4aa`):** `render.yaml` originally specified a persistent disk; Render's free tier rejects that outright at deploy time. Removed, documented as a tradeoff rather than silently worked around.

## Design system (if touching UI)

Travel-journal / departure-board motif, intentionally chosen to avoid generic "cream background + muted terracotta accent" AI-design defaults (see `/mnt/skills/public/frontend-design/SKILL.md` if you have it available — same reasoning applies here). Key tokens live in `frontend/tailwind.config.js`:
- `ink` (dark navy) — primary text, and the deliberate dark background for the homepage hero (a real high-contrast anchor, not another soft-neutral section)
- `fog` / `paper` — cool near-white background/card tones (kept intentionally un-warm after an earlier pass read as "beige")
- `amber` — the one saturated accent, used sparingly for CTAs and the departure-board hero text
- `seaglass` — secondary accent (ratings, eyebrows)
- Signature elements: passport-stamp rating badge (`RatingStamp.tsx`), boarding-pass-styled booking confirmation (`BookingTicket.tsx`)

Don't drift this back toward a generic dashboard look without discussing it — the visual direction was a deliberate, reviewed choice.

## Testing philosophy here

Per the original brief, this intentionally has "a few meaningful tests," not exhaustive coverage — 18 backend + 10 frontend, prioritizing the trickiest logic (booking date-overlap detection, pricing math, auth flow, and the search-staleness regression) over broad shallow coverage. If you add tests, keep that prioritization rather than padding coverage numbers with trivial snapshot-style tests.

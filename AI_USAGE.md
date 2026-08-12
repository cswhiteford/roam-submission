# How I used AI/LLMs on this project

**Tool:** Claude (Anthropic), used conversationally with direct file/code execution access — not a code-completion plugin, but an agent that wrote, ran, and tested files in a real environment as we went.

## General approach

I treated this less like "ask AI to build a project" and more like directing a capable pair programmer: I made the product and scope decisions up front (depth, repo structure, DB choice, auth approach, deployment targets, design direction) through a short back-and-forth before any code was written, then let the AI execute against that spec. Concretely:

1. **Requirements review first.** Before writing anything, I had the AI read the full brief back and flag genuine ambiguities (auth scope, payment realism, backend "minimal-ness", testing depth) rather than silently guessing. I answered those as explicit decisions.
2. **Backend before frontend, verified at each layer.** Schema → routes → tests → a live smoke test with `curl` against a running server, before any UI was written. This caught real issues early (e.g., a booking-overlap query needed testing, not just review) instead of discovering them once the frontend was layered on top.
3. **Typecheck/lint/test/build as gates, not an afterthought.** After each meaningful chunk (backend routes, frontend pages), I had the AI run `tsc --noEmit`, ESLint, and the test suite, and fix what failed before moving on — rather than writing the whole app and debugging at the end.
4. **Design as a deliberate step, not a default.** For the UI, I explicitly asked for a distinctive visual direction rather than accepting a generic dashboard/card-grid look. The AI proposed a coherent design system (palette, type pairing, a signature "boarding pass" confirmation moment) before writing component code against it.

## Guardrails / what I checked myself

- **I made the product decisions, not the AI.** Scope depth, stack choices (SQLite vs Postgres, monorepo vs polyrepo, real auth vs mocked), and deployment targets were all decisions I made explicitly when asked, not left to the AI's defaults.
- **I required working proof at each stage**, not just generated code: typecheck passing, lint clean, tests actually executed and green, a production build that actually completes, and a live `curl` smoke test against the running backend before trusting any endpoint.
- **I reviewed the tradeoffs write-up for accuracy** rather than taking it at face value — the "what I simplified" section in the README reflects real limitations I confirmed in the code (e.g., no pagination on `/stays`, availability computed by scanning bookings rather than a dedicated table), not generic boilerplate caveats.
- **Nothing here is production-hardened by default**, and I didn't ask the AI to claim otherwise: payment is explicitly mocked, review moderation doesn't exist, and the README says so directly rather than glossing over it.

## What I'd change about my own process next time

Given more time, I'd have the AI write tests slightly earlier in each cycle (test-first for the trickier logic like the booking-overlap check) rather than after the route was already working — the tests would likely have been sharper about edge cases if written from the spec instead of validating code that already existed.

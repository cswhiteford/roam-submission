# How I used AI/LLMs on this project

**Tool:** Claude (Anthropic), used conversationally with direct file and code execution access. Not a code-completion plugin, but an agent that wrote, ran, and tested files in a real environment as we went.

**Time spent:** the brief recommends 4 to 6 hours and calls it a firm timebox. I worked on this from roughly noon to 5:30pm in one sitting, which fits inside that window.

## General approach

I treated this less like asking an AI to build a project and more like directing a capable pair programmer. I made the product and scope decisions up front (depth, repo structure, database choice, auth approach, design direction) through a short back and forth before any code was written, then let the AI execute against that spec. Concretely:

1. **Requirements review first.** Before writing anything, I had the AI read the full brief back and flag genuine ambiguities (auth scope, payment realism, how minimal the backend should be, testing depth) rather than silently guessing. I answered those as explicit decisions.
2. **Backend before frontend, verified at each layer.** Schema, then routes, then tests, then a live smoke test with `curl` against a running server, before any UI was written. This caught real issues early, such as the booking overlap query needing actual test coverage rather than just a read through, instead of discovering them once the frontend was layered on top.
3. **Typecheck, lint, test, and build as gates, not an afterthought.** After each meaningful chunk of backend routes or frontend pages, I had the AI run `tsc --noEmit`, ESLint, and the test suite, and fix what failed before moving on, rather than writing the whole app and debugging at the end.
4. **Design as a deliberate step, not a default.** For the UI, I explicitly asked for a distinctive visual direction rather than accepting a generic dashboard or card-grid look. The AI proposed a coherent design system (palette, type pairing, a signature boarding-pass confirmation moment) before writing component code against it.

## Guardrails and what I checked myself

I made the product decisions, not the AI. Scope depth, stack choices (SQLite versus Postgres, monorepo versus separate repos, real auth versus mocked), and how far to take the design direction were all decisions I made explicitly when asked, not left to the AI's defaults.

I required working proof at each stage, not just generated code: typecheck passing, lint clean, tests actually executed and green, a production build that actually completes, and a live `curl` smoke test against the running backend before trusting any endpoint.

I reviewed the tradeoffs write-up for accuracy rather than taking it at face value. The tradeoffs and known-limitations sections in the README reflect real gaps I confirmed in the code myself, such as the JWT secret's fallback and the regex-only date validation, not generic boilerplate caveats.

Nothing here is presented as more finished than it is. Payment is explicitly mocked, review moderation doesn't exist, and several backend correctness and security gaps are named directly in the README rather than glossed over.

## What I'd change about my own process next time

Given more time, I'd have the AI write tests slightly earlier in each cycle, test first for the trickier logic like the booking overlap check, rather than after the route was already working. The tests would likely have been sharper about edge cases if written from the spec instead of validating code that already existed.

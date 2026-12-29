---
source: tests/support/e2e/statistics.ts
source_sha256: fc0ce16fe0d43e2d89e3f41932c095b622ace3b583e7a75ecef558eacd69d8b7
context_sha256: 1c1c51debca65ea1c09507801b22bac239f95941f5c2c5889587df65c1a2800f
generated_at: 2026-12-29T05:15:05.466210+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/statistics.ts

## Purpose
Cypress helper that turns on Umami usage statistics for a single test. A build with no Umami configured never asks for consent, so a spec about the consent question would have nothing to check. This helper configures Umami at test time and stubs the tracker script so no real network call is made.

## Key elements
- `SCRIPT` (private constant): `https://umami.invalid/script.js`. The `.invalid` TLD never resolves, so only the stub can answer it.
- `switchStatisticsOn()`: the only export. Call it before the visit. It does two things:
  - Registers `cy.intercept` for `GET` on `SCRIPT`, replying with an empty body and a `text/javascript` content type.
  - Registers a `window:before:load` handler that sets `__APP_CONFIG` on the page's window to `UMAMI_SRC` (the stub URL) and a fixed `UMAMI_WEBSITE_ID` (`00000000-0000-4000-8000-000000000001`). It spreads the existing `__APP_CONFIG` first so values already there, such as the shard's `API_URL`, are kept.

## Relationships
- The neighbors are `src/modules/notes/tests/e2e/note.cy.ts`, `tests/e2e/specs/consent.cy.ts` and `tests/e2e/specs/journeys/vi6-a-first-visit-in-my-own-language.cy.ts`. Each is a Cypress spec in the dependency graph, and they presumably call `switchStatisticsOn()` to get a consent prompt.
- It writes to the app's runtime override, `__APP_CONFIG` (see `src/infrastructure/runtime-config.ts`), which the app reads at boot.
- It builds on the global Cypress hook, which has already put the shard's `API_URL` into `__APP_CONFIG`.

## Notes
- The handler runs on every page load for the rest of the test, reloads included.
- Switching statistics on does not grant consent. The global hook's "denied" cookie still applies until the test clears it.
- The helper must be called before `cy.visit`, or the first page load will miss the config.

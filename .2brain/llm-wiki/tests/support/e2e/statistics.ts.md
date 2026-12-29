---
source: tests/support/e2e/statistics.ts
source_sha256: fc0ce16fe0d43e2d89e3f41932c095b622ace3b583e7a75ecef558eacd69d8b7
context_sha256: b099a3801012ba41bdf813914f5847d2646eecd715ae697f781b760842ce2604
generated_at: 2026-12-29T06:17:59.705173+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/statistics.ts

## Purpose
Cypress helper that turns on Umami usage statistics for a single spec. A build without Umami configured never asks for consent, so specs about the consent question would have nothing to check. This helper configures Umami at test time and stubs the tracker script, so no real network request is made.

## Key elements
- `SCRIPT` (private constant): `https://umami.invalid/script.js`. The `.invalid` TLD never resolves, so only the stub can answer it.
- `switchStatisticsOn(): void`: the only export.
  - Uses `cy.intercept` to answer `GET` on the script URL with an empty body and a `text/javascript` content type.
  - Registers a `window:before:load` handler that sets `__APP_CONFIG` on each page window, so it applies to reloads too. The handler spreads any existing `__APP_CONFIG`, then sets `UMAMI_SRC` to the stub URL and `UMAMI_WEBSITE_ID` to a fixed placeholder UUID (`00000000-0000-4000-8000-000000000001`).

## Relationships
- The five neighbor specs are `two-factor.cy.ts`, `note.cy.ts`, `consent.cy.ts`, `ac28-my-no-counts-here-too.cy.ts` and `vi6-a-first-visit-in-my-own-language.cy.ts`. They depend on this file, and they are the likely callers of `switchStatisticsOn`. The file content doesn't show how each one uses it.
- It writes to the app's runtime override, `__APP_CONFIG`, which the comment says is defined in `src/infrastructure/runtime-config.ts` and read at boot.
- It cooperates with a global Cypress hook that has already put the shard's `API_URL` into `__APP_CONFIG`. Spreading the existing value keeps that `API_URL`. The same hook sets a "denied" consent cookie.

## Notes
- Call it **before** `cy.visit`, so the intercept and the `window:before:load` handler are in place when the page loads.
- The helper does not grant consent. The global hook's "denied" cookie still applies until the test clears it, so the visitor's choice stays with the test.
- The `cy.on` listener and the intercept apply only to the running test.

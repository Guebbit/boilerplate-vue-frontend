---
source: tests/support/e2e/journey.ts
source_sha256: a28eca0432955db082d3f5f36f842485381726d3f6f127d49effa57f699e966e
context_sha256: f5059e0805f945020ac8a9b6d3c9b5e022a173269d0cee115a002da7ca5a1506
generated_at: 2026-12-14T11:58:04.117167+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/journey.ts

## Purpose
Registers the custom Cypress commands that long "journey" specs are built from: naming phases of a test (`cy.step`) and moving the demo backend's clock or running its background jobs. Step names are stamped onto failure messages, because that is the only place CI output reliably shows where in a long story a test broke (`cy.log` never reaches the terminal).

## Key elements
- **`cy.step(name)`**: Logs a bold `STEP` line and sets the current step when the command runs, not when it is queued, via `cy.then`. Failures get the prefix `[step: <name>]` until the next step or the end of the test.
- **`Cypress.on('fail')` handler**: Rewrites `error.message` with `prefixWithStep(message, currentStep)` and rethrows, so the failure is not swallowed.
- **`cy.travel(ms)`**: Sends `POST {apiUrl}/__test/clock` with `{ advanceMs }`, then runs the `forgetAdminTokens` task so staff sessions kept for `cy.apiAs` are re-created on next use. Throws on the live profile.
- **`cy.runJob(name)`**: Sends `POST /__test/jobs/:name` and yields `{ job, result }`. On a 404 it fetches `GET /__test/jobs` and fails with the list of job names the backend carries. Any other non-200 status fails the test. Throws on the live profile.
- **`cy.travelEverywhere(ms)`**: Calls `cy.travel(ms)`, then moves a Date-only browser clock. It installs the clock with `cy.clock(Date.now() + ms, ['Date'])` on first use and calls `tick(ms)` on later uses.
- **`cy.grantClipboard()`**: Grants `clipboardReadWrite` and `clipboardSanitizedWrite` for the `baseUrl` origin. It sends `Browser.grantPermissions` over Cypress's CDP channel (`Cypress.automation('remote:debugger:protocol', …)`).
- **`cy.stubWindowOpen()`**: Stubs `win.open` on the current window and aliases the stub `@windowOpen`.
- **`declare global` block**: Adds typings for all of these commands to `Cypress.Chainable`.
- **Module state**: `currentStep` and `browserClock` are reset in `beforeEach` hooks, so neither leaks between tests.

## Relationships
- **`scripts/e2e/step-prefix.ts`**: Provides `prefixWithStep`, which the `fail` handler uses to build the prefixed message.
- **`tests/support/stub.ts`**: Provides `asStub`, which wraps every command implementation so it type-checks as a Cypress command function.
- **`tests/support/e2e/e2e.ts`**: No direct import is visible in this file. Journey specs presumably load this module through that support entry point.

## Notes
- `travel`, `runJob` and `travelEverywhere` work only on the demo backend. Open the test with `cy.skipUnlessDemo()`. They read `liveProfile` and `apiUrl` from `cy.env`.
- Moving the clock runs no job. Trigger the reacting behavior separately, for example with `cy.runJob`.
- The server clock only goes forward, and TTL indexes never move. A jump past a day ends a `loginAs` session. Staff and admin sessions also end after 30 minutes without a request.
- The browser clock covers `Date` only, so timers keep running. To have a page start on the moved clock, install it before `cy.visit`.
- `grantClipboard` needs a Chromium-family browser and must be called after `cy.visit()`. `stubWindowOpen` also needs `cy.visit()` first, and must be called again after a full page reload.

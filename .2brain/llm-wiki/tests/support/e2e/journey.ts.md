---
source: tests/support/e2e/journey.ts
source_sha256: 512dae36b7d3e014f7d79eab1730c5e0fa56b1eb71de2def374aab01b8dda4e6
context_sha256: f5059e0805f945020ac8a9b6d3c9b5e022a173269d0cee115a002da7ca5a1506
generated_at: 2026-12-15T05:25:30.716339+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/journey.ts

## Purpose
Cypress custom commands for long "journey" specs, where one `it` walks a whole story. It lets a spec name its phases (`cy.step`) so failures say where in the story they happened. It also gives specs levers on the demo backend's clock and jobs, plus two browser helpers (clipboard, `window.open`). Importing the file registers the commands and the global `fail` and `beforeEach` hooks.

## Key elements
- **`cy.step(name)`**: logs a bold `STEP` entry and sets the module-level `currentStep`. The assignment goes through `cy.then` (`enterStep`) so it happens when the command runs, not when the queue is built.
- **`Cypress.on('fail')` handler**: rewrites `error.message` with `prefixWithStep(error.message, currentStep)` and rethrows, so the step name shows up in CI output.
- **`cy.travel(ms)`**: sends `POST {apiUrl}/__test/clock` with `{ advanceMs: ms }` to move the backend clock forward. It throws if the `liveProfile` env is `true`.
- **`cy.runJob(name)`**: sends `POST {apiUrl}/__test/jobs/:name` and yields `{ job, result }`. It throws on `liveProfile`. On a 404 it calls `listedJobs` (`GET /__test/jobs`) and lists the job names the backend carries. Any other non-200 status fails an `expect`.
- **`cy.travelEverywhere(ms)`**: calls `cy.travel(ms)`, then moves a Date-only browser clock. The first call installs the clock with `cy.clock(Date.now() + ms, ['Date'])` and keeps it in `browserClock`. Later calls `tick(ms)` it.
- **`cy.grantClipboard()`**: grants `clipboardReadWrite` and `clipboardSanitizedWrite` for the `baseUrl` origin. It sends `Browser.grantPermissions` through `Cypress.automation('remote:debugger:protocol', …)`.
- **`cy.stubWindowOpen()`**: stubs `win.open` on the current window and aliases it `@windowOpen`.
- **Global `Cypress.Chainable` augmentation**: declares types for all six commands.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which wraps every command implementation so it type-checks against its declared command type.
- `scripts/e2e/step-prefix.ts`: supplies `prefixWithStep`, which builds the `[step: <name>]` message prefix used in the `fail` handler.
- `tests/support/e2e/e2e.ts`: listed as a graph neighbor, but this file doesn't import it or reference it by name.

## Notes
- `travel`, `runJob` and `travelEverywhere` are demo-backend only. The docs say to open the test with `cy.skipUnlessDemo()`, which this file doesn't define.
- The backend clock only moves forward. A jump past a day ends a `loginAs` session. Staff and admin sessions end after 30 minutes idle. TTL indexes never move.
- `travel` moves only the server clock. It runs no job, so trigger the reacting behavior separately.
- `travelEverywhere` installs the browser clock lazily. To have the page start on it, call it before `cy.visit`.
- Both `currentStep` and `browserClock` are reset in `beforeEach`, so neither leaks into the next test.
- `grantClipboard` needs a Chromium-family browser and must be called after `cy.visit()`. `stubWindowOpen` must be called after `cy.visit()` and again after a full reload.
- Job names spell `:` as `-` (`sweep:reservations` becomes `sweep-reservations`).

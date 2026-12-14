---
source: tests/support/e2e/journey.ts
generated_at: 2026-12-14T08:48:17.833547+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/journey.ts

## Purpose
Registers Cypress custom commands for "journey" specs: long end-to-end tests that walk a whole story in one `it`. It provides named steps, so a failure reports where in the story it broke, and levers that move the demo backend's clock and run its background jobs.

## Key elements
- `cy.step(name)`: logs a bold `STEP` line and sets the module-level `currentStep`. The assignment is queued via `cy.then` (`enterStep`) so it happens when the command runs, not when the queue is built.
- `Cypress.on('fail')` handler: prefixes the error message with the current step via `prefixWithStep(error.message, currentStep)`, then rethrows. The stack keeps the original.
- `cy.travel(ms)`: calls the backend's `POST /__test/clock` with `{ advanceMs: ms }`. This moves only the server clock.
- `cy.runJob(name)`: calls `POST /__test/jobs/:name` and yields `{ job, result }`. On a 404 it fails with a message listing the backend's jobs (fetched through `listedJobs` from `GET /__test/jobs`). Any other non-200 status fails the assertion.
- `cy.travelEverywhere(ms)`: calls `cy.travel(ms)`, then moves a Date-only browser clock (`cy.clock(Date.now() + ms, ['Date'])`). The clock is installed on first use and advanced with `tick` afterwards, and it is held in `browserClock`.
- `cy.grantClipboard()`: grants clipboard read/write for the `baseUrl` origin via `Browser.grantPermissions`, sent through `Cypress.automation('remote:debugger:protocol')`.
- `cy.stubWindowOpen()`: stubs `win.open` on the current window and aliases it `@windowOpen`.
- `declare global` block: adds all of these commands to `Cypress.Chainable`, with the usage notes as doc comments.

## Relationships
- `scripts/e2e/step-prefix.ts`: supplies `prefixWithStep`, which formats the failure-message prefix. The doc comments give the format as `[step: <name>]`.
- `tests/support/stub.ts`: supplies `asStub`, which wraps each command implementation passed to `Cypress.Commands.add`. A comment explains that `.then()` callbacks returning nothing would otherwise type as "subject unchanged" rather than `Chainable<void>`.
- `tests/support/e2e/e2e.ts`: no direct interaction is visible in this file.

## Notes
- `travel`, `runJob` and `travelEverywhere` are demo-only. The first two throw if the `liveProfile` env is `true`. Open those tests with `cy.skipUnlessDemo()`.
- Moving the clock runs no job. Trigger the reacting behavior separately, for example through `runJob`.
- Limits on clock jumps:
  - The server clock only goes forward.
  - A jump past a day ends a `loginAs` session.
  - Staff and admin sessions idle out after 30 minutes without a request.
  - TTL indexes never move.
- Job names spell `:` as `-`, so `sweep:reservations` becomes `sweep-reservations`.
- To start a page on the browser clock, call `travelEverywhere` before `cy.visit`. The browser clock is Date-only, so timers keep running.
- `grantClipboard` needs a Chromium-family browser and must be called after `cy.visit()`. `stubWindowOpen` must be called after `cy.visit()` and again after a full reload.
- `beforeEach` hooks reset `currentStep` and `browserClock` so neither leaks into the next test.

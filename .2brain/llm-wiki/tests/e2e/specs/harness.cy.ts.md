---
source: tests/e2e/specs/harness.cy.ts
source_sha256: 8aa299377d1278e9bdd30afe8eb629c3604701ca63f239dc28c961f0a8563494
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:44:05.948743+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/harness.cy.ts

## Purpose
A Cypress spec that tests the journey harness itself: `cy.travel`, the job lever, and the browser helpers. Journey specs depend on these tools, so they are verified once here instead of by whichever journey lands first. The clock and job-lever cases are demo-only (backend `/__test/*` endpoints) and begin with `cy.skipUnlessDemo()`. The other cases run on both profiles. The file is marked `requires-module: none`.

## Key elements
- `HOUR_MS` / `DRIFT_MS`: constants for one hour (3,600,000 ms) and the tolerated real-time drift between clock reads (5000 ms).
- `clockOffset()`: GETs `<apiUrl>/__test/clock` (via `cy.env(['apiUrl'])`) and yields the body's `offsetMs`.
- `beforeEach`: visits `/en`, then calls `cy.restore()`.
- **`cy.travel`** test: checks the offset starts below `DRIFT_MS`, then that `cy.travel(HOUR_MS)` raises it to at least `HOUR_MS - DRIFT_MS`. A later `cy.restore()` brings it back below `DRIFT_MS`. Uses `cy.step` to label the phases.
- **Job lever** test: `GET /__test/jobs` returns a `jobs` array, and `POST /__test/jobs/not-a-job` returns 404 (`failOnStatusCode: false`).
- **Browser helpers** tests:
  - `cy.grantClipboard()`: after a `realClick()` on the body, writes and reads back text through `navigator.clipboard`.
  - `cy.stubWindowOpen()`: after the stub, `win.open('/en/login', '_blank')` is asserted through the `@windowOpen` alias with `calledOnceWith`.

## Relationships
This file has no graph neighbors. It interacts only with the backend's demo-only `/__test/*` routes over HTTP.

## Notes
- No job is actually run here. The lever only carries jobs that enabled modules declare, `notes` declares none, and the app's own reapers (`reap:quarantine`, `sweep:outbox`) are not module jobs. A tier whose module declares a job should add a case that runs it.
- The clipboard test needs a real click first, because the browser refuses clipboard access to a document nobody has interacted with.

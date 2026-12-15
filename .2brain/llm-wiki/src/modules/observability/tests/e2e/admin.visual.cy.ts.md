---
source: src/modules/observability/tests/e2e/admin.visual.cy.ts
source_sha256: 2abe62ec1c0695802db033182a5c2a20ab79f0db0313d4d9cb4bd31372b0ff1d
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T11:05:57.440411+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/e2e/admin.visual.cy.ts

## Purpose

Cypress visual-regression spec for the observability module's admin screen (`/en/admin`). It is a screen list only: it declares which page to photograph and which volatile regions to mask, then hands everything to the shared sweep helper. Baseline PNGs are stored in `__snapshots__/` beside this file so they are removed together with the module.

## Key elements

- `sweepVisual('admin', [...], 'admin')` – the only call in the file. It is imported from `tests/support/e2e/visual-sweep.ts`. The first argument is `'admin'` and the last is also `'admin'`; the file does not say what either one means, so check `sweepVisual` for that.
- Screen entry `admin-dashboard`:
  - `route: '/en/admin'`
  - `readySelector: '#admin-page'`, the element to wait for before capturing.
  - `redact`: selectors masked because their values change on every run. These are:
    - the clock and other `span.text-sm.opacity-muted` text
    - the large figures on KPI cards 5 and above (`.v-card:nth-child(n+5)`)
    - the `dd` values for `outbox-pending`, `outbox-dead`, `database-queries`, `database-errors` and `requests-in-flight` (all `data-test` hooks)
  - `redactIfPresent`: `[data-test=job-row] dd`. A fresh demo has no job runs, so these rows may not exist.

## Relationships

- Depends only on `tests/support/e2e/visual-sweep.ts`, which holds the sweep logic: navigation, waiting, redaction and snapshot comparison. This file supplies the screen list and the redaction selectors.

## Notes

- This suite is not part of `npm run complete`. Run it with `npm run test:e2e:visual`.
- Re-record baselines with `npm run test:e2e:visual:update`, and only after looking at the diff image. Re-recording blindly makes the suite worthless.
- Status cards 1-4 are intentionally left unmasked and are photographed. Masks are positional (`nth-child(n+5)`), so reordering or adding cards on the admin page can change what is redacted.

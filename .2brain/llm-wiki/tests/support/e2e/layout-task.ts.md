---
source: tests/support/e2e/layout-task.ts
source_sha256: db29de35c56845685f0889e64431ee452e9ba928b19333faccf4dfa6860a5a27
context_sha256: 9d150b42a9f4c860eb665a6126b219318a66147ee32906e538ae1d6c58750fca
generated_at: 2026-12-14T08:48:46.037010+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-task.ts

## Purpose
The Node-side half of `cy.checkLayout()`. The browser half fails only on blocking findings, and the Cypress log is not read during `cypress run`. This file therefore persists every layout finding (accepted and advisory ones included) to `reports/a11y/<spec>.layout.json`, next to the axe report that CI already uploads. It is exposed as a `cy.task` because browser code cannot write files.

## Key elements
- `LayoutRecordRequest` (interface): the payload `cy.checkLayout()` sends to the task.
  - `spec`: `Cypress.spec.relative`, which names the report file.
  - `context`: the state's label, size and text mode, used as the report entry's key.
  - `url`: the page URL when the checks ran.
  - `findings`: an array of `LayoutFinding`.
- `recordLayoutFindings(request, directory)`: records one audited state's findings. It delegates to `recordSpecEntry` with an entry of `{ url, recordedAt (ISO timestamp), findings }` and the `.layout` suffix. It returns the absolute path of the report file.

## Relationships
- `cypress.config.ts`: registers this function as a task and passes `reports/a11y` as `directory`.
- `scripts/e2e/layout-findings.ts`: supplies the `LayoutFinding` type (type-only import).
- `tests/support/e2e/spec-report.ts`: supplies `recordSpecEntry`, which does the actual report-file writing. This module only shapes the entry and picks the `.layout` suffix.
- `tests/support/e2e/layout-checks.ts`: not imported here. The header comment describes this file as the Node half of the browser-side check, so that file is presumably where the browser half lives.

## Notes
- `recordedAt` is generated at record time with `new Date().toISOString()`, not supplied by the caller.
- The `.layout` suffix is what separates these files from the axe reports in the same directory.

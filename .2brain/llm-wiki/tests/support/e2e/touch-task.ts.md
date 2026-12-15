---
source: tests/support/e2e/touch-task.ts
source_sha256: 134af7a5a2c41cfbe41457a761db48d8ac13ce868d5718d3312ce70a5037f018
context_sha256: c8713978ff0c697a026008f0556021d0d494b269551d8179ddec4961bc21d28f
generated_at: 2026-12-14T12:00:42.312775+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/touch-task.ts

## Purpose
The Node-side half of `cy.checkTouchReachable()`. A Cypress log is only read in `cypress open`, so findings that don't fail a test (the hints) would scroll past once. This file writes every touch finding to `reports/touch/<spec>.json`, which CI uploads like the a11y reports. It exists as a `cy.task` because the browser can't write files.

## Key elements
- `TouchRecordRequest` (interface): the payload the browser sends for one page scan.
  - `spec`: `Cypress.spec.relative`, used to name the report file.
  - `context`: the label the caller passed to `cy.checkTouchReachable()`.
  - `url`: where the page was when scanned.
  - `findings`: an array of `TouchFinding`.
- `recordTouchFindings(request, directory)`: records one scan's findings and returns the absolute path of the report file. It calls `recordSpecEntry` with the spec, the context, and an entry holding `url`, an ISO `recordedAt` timestamp and `findings`.

## Relationships
- `cypress.config.ts`: registers this as a task and passes `reports/touch` as `directory`.
- `scripts/e2e/touch-findings.ts`: supplies the `TouchFinding` type (type-only import).
- `tests/support/e2e/spec-report.ts`: supplies `recordSpecEntry`, which does the actual per-spec report writing.
- `tests/support/e2e/touch.ts`: not imported here. By the module doc, it is the browser side that sends the `TouchRecordRequest` via the task.

## Notes
- The file is a thin wrapper. The file layout and how repeated scans in one spec are combined are decided in `recordSpecEntry`, not here.
- `recordedAt` is set when the task runs, in Node, not in the browser.

---
source: tests/support/e2e/touch-task.ts
source_sha256: 134af7a5a2c41cfbe41457a761db48d8ac13ce868d5718d3312ce70a5037f018
context_sha256: c8713978ff0c697a026008f0556021d0d494b269551d8179ddec4961bc21d28f
generated_at: 2026-12-14T08:49:44.827063+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/touch-task.ts

## Purpose
The Node-side half of the touch-reachability check. It writes every touch finding, including non-failing hints, to disk under `reports/touch/<spec>.json`. Cypress logs are only seen in `cypress open`, so without this the hints would scroll past once. CI uploads the reports, as it does for the a11y reports. It has to be a `cy.task` because the browser cannot write files.

## Key elements
- `TouchRecordRequest`: the payload the browser side sends to the record task.
  - `spec`: `Cypress.spec.relative`, which names the report file.
  - `context`: the label the caller passed in.
  - `url`: where the page was when scanned.
  - `findings`: a `TouchFinding[]`.
- `recordTouchFindings(request, directory)`: records one scan's findings and returns the absolute path of the report file. It delegates to `recordSpecEntry`, storing `url`, an ISO `recordedAt` timestamp and the `findings`.

## Relationships
- `cypress.config.ts`: registers this as a task and passes `reports/touch` as `directory`.
- `scripts/e2e/touch-findings.ts`: supplies the `TouchFinding` type (type-only import).
- `tests/support/e2e/spec-report.ts`: provides `recordSpecEntry`, which handles the actual file writing, keyed by directory, spec and context.
- `tests/support/e2e/touch.ts`: not imported here. The file's doc comment describes this as the Node half of the touch check, which presumably lives on the browser side.

## Notes
- `recordedAt` is generated at record time with `new Date().toISOString()`, not taken from the browser.
- The `directory` is a parameter rather than a constant, so the config decides the output location.

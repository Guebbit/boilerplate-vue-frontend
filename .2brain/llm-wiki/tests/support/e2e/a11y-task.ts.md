---
source: tests/support/e2e/a11y-task.ts
source_sha256: fcae3fa5cdc228aa7aa4cf9ae65e8a31d857334a77496c6a8a62394dfd8538b8
context_sha256: 11d6788532aac6b455ed8d858ad0f642d7d88c852c1f8fd99030b37760819483
generated_at: 2026-12-14T11:55:06.913380+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-task.ts

## Purpose
This file is the Node half of `cy.checkPageA11y()`. The browser half only gates on `serious`/`critical` axe findings and logs the rest. A Cypress log is effectively lost in `cypress run`. This task writes every finding to disk instead, as one JSON file per spec under `reports/a11y/`. CI uploads those files as an artifact, so the data is there if the gating threshold is tightened later. It has to be a `cy.task` because the browser cannot write files.

## Key elements
- `A11yViolationRecord` is the subset of an axe `Result` that gets kept: `id`, `impact`, `help`, `helpUrl`, `tags`, and `nodes` (each with `target` and `html`).
- `A11yRecordRequest` is the payload sent by `cy.checkPageA11y()`. It holds:
  - `spec`: `Cypress.spec.relative`, which names the report file.
  - `context`: the route's human-readable label.
  - `url`: the page URL when axe ran.
  - `violations`: the findings.
  - `needsReview`: axe's `incomplete` results. These are reported for a human and never gate.
- `recordA11yViolations(request, directory)` records one audit's findings and returns the absolute path of the report file. It calls `recordSpecEntry` with `url`, an ISO `recordedAt` timestamp, `violations` and `needsReview`.

## Relationships
- `tests/support/e2e/spec-report.ts` provides `recordSpecEntry`, which does the read-merge-write of the per-spec file. This file only supplies the entry contents.
- `cypress.config.ts` registers `recordA11yViolations` as a task and passes `reports/a11y` as the `directory`.

## Notes
- The task must return something serialisable. Returning `undefined` makes Cypress fail the command, which is why it returns the file path.
- Each report file has one entry per audited state, keyed by the `context` label.

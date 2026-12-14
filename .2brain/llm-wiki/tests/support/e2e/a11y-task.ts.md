---
source: tests/support/e2e/a11y-task.ts
source_sha256: fcae3fa5cdc228aa7aa4cf9ae65e8a31d857334a77496c6a8a62394dfd8538b8
context_sha256: 11d6788532aac6b455ed8d858ad0f642d7d88c852c1f8fd99030b37760819483
generated_at: 2026-12-14T08:45:58.306455+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/a11y-task.ts

## Purpose
The Node half of `cy.checkPageA11y()`. The browser-side command only fails on `serious`/`critical` axe findings and merely logs the rest, and those logs are effectively lost in `cypress run`. This task persists every finding to disk (one JSON file per spec under `reports/a11y/`, uploaded by CI as an artifact) so a later decision to tighten the threshold can start from data. It has to be a `cy.task` because the browser cannot write files.

## Key elements
- `A11yViolationRecord` – the trimmed subset of an axe result that is kept: `id`, `impact`, `help`, `helpUrl`, `tags`, and `nodes` (each with `target` selectors and `html`).
- `A11yRecordRequest` – the payload sent from the browser: `spec` (`Cypress.spec.relative`, which names the file), `context` (the route's human label), `url`, `violations`, and `needsReview` (axe `incomplete` results, reported for a human and never gating).
- `recordA11yViolations(request, directory)` – records one audit's findings and returns the absolute path of the report file. It delegates to `recordSpecEntry`, adding `url`, an ISO `recordedAt` timestamp, `violations` and `needsReview`.

## Relationships
- `tests/support/e2e/spec-report.ts` – supplies `recordSpecEntry`, which does the per-spec read-merge-write. This file only shapes the entry.
- `cypress.config.ts` – registers this as a task and passes `reports/a11y` as the `directory` argument.

## Notes
- The task must return something serialisable. Returning the file path avoids `undefined`, which makes Cypress fail the command.
- The file holds one entry per audited state, keyed by the `context` label, within one file per spec.

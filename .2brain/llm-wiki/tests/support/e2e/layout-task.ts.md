---
source: tests/support/e2e/layout-task.ts
source_sha256: db29de35c56845685f0889e64431ee452e9ba928b19333faccf4dfa6860a5a27
context_sha256: 9d150b42a9f4c860eb665a6126b219318a66147ee32906e538ae1d6c58750fca
generated_at: 2026-12-14T11:58:34.073784+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-task.ts

## Purpose
The Node half of `cy.checkLayout()`. The browser half fails only on blocking findings, and nobody reads the Cypress log in `cypress run`. This file writes every layout finding, including the advisory and accepted ones, to `reports/a11y/<spec>.layout.json`. That sits beside the axe report CI already uploads. It has to be a `cy.task` because the browser can't write files.

## Key elements
- **`LayoutRecordRequest`** is the payload sent for one audited state. Its fields are:
  - `spec`: `Cypress.spec.relative`, which the report file is named after.
  - `context`: the state's label, size and text mode. It is the report entry's key.
  - `url`: where the page was when the checks ran.
  - `findings`: a `LayoutFinding[]`.
- **`recordLayoutFindings(request, directory)`** records one state's findings. It calls `recordSpecEntry` with the `.layout` suffix. The entry holds `url`, an ISO `recordedAt` timestamp and `findings`. It returns the absolute path of the report file.

## Relationships
- `cypress.config.ts` registers this as a task. It passes `reports/a11y` as `directory`.
- `scripts/e2e/layout-findings.ts` supplies the `LayoutFinding` type (type-only import).
- `tests/support/e2e/spec-report.ts` supplies `recordSpecEntry`, which does the file writing and keying by spec and context.
- `tests/support/e2e/layout-checks.ts` is a neighbor in the dependency graph. This file doesn't import it, and its content doesn't show how it relates to this file.

## Notes
- `recordedAt` is generated here at record time with `new Date().toISOString()`. The caller doesn't supply it.
- The `.layout` suffix keeps these reports apart from the axe report for the same spec.

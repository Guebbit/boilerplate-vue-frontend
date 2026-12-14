---
source: tests/cross-cutting/viewport-matrix.spec.ts
source_sha256: 5de0c107670bec9716c97c31bf94117bb7adb3b340a296b08e1403549d0f0d90
context_sha256: 3ba3808449f5035ab4023d423fad14ace037a41e609c22c51f1db3c499443ff6
generated_at: 2026-12-14T08:43:18.458693+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/viewport-matrix.spec.ts

## Purpose
A Vitest guard spec that keeps device sizes for the browser suites defined in one place, `scripts/e2e/viewports.ts`. It reads source text and fails if a size is typed anywhere else, since duplicated sizes drift (e.g. 390 vs 375) and layout bugs at one size go unnoticed. It also checks the `index.html` meta viewport for zoom-friendliness.

## Key elements
- `SCANNED`: the list of `.ts` files checked. It covers `tests/e2e`, `tests/support/e2e`, `tests/support/lighthouse`, `scripts/e2e`, `scripts/lighthouse`, per-module `src/modules/*/tests/**/e2e/` files, and `cypress.config.ts`. It excludes the matrix file and this spec. Unit specs are deliberately left out.
- `sources(directory)`: recursively collects `.ts` files, skipping `node_modules`.
- `filesMatching(pattern)`: returns the scanned files whose contents match a regex.
- `SIZE_LITERAL`: matches `width`/`height`/`viewportWidth`/`viewportHeight` followed by a 3–4 digit number.
- `SIZE_PAIR`: matches a `[w, h]` pair on a line that names a device (viewport, phone, tablet, desktop, screen, size). A bare pair is not matched, so status-code pairs like `[403, 404]` are safe.
- Test group "the viewport matrix":
  - Checks the scan is not vacuous: it is non-empty and includes `tests/support/e2e/a11y-sweep.ts`.
  - Checks no file contains a size literal or size pair.
  - Checks `cy.viewport(` is called only in one designated seam file.
  - Checks no `REPORT_VIEWPORTS` name appears in `VIEWPORTS`.
- Test group "the meta viewport":
  - Requires `width=device-width` and `initial-scale=1`.
  - Forbids `user-scalable=no` or `user-scalable=0`.
  - Requires `maximum-scale` to be at least 5 (or absent), following axe's `meta-viewport-large` rule and WCAG 1.4.4.

## Relationships
- Imports `VIEWPORTS` and `REPORT_VIEWPORTS` from `scripts/e2e/viewports.ts`, the single source of sizes. The spec asserts that the report-only names are disjoint from the swept matrix. It also excludes that file from the scan, because it is the one place allowed to type sizes.

## Notes
- Paths resolve from `process.cwd()`, so tests must be run from the repo root.
- This spec excludes itself from the scan because it contains the forbidden patterns.
- The checks are regex-based text scans, not AST analysis. They detect only the patterns above.

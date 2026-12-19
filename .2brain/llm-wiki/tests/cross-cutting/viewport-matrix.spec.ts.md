---
source: tests/cross-cutting/viewport-matrix.spec.ts
source_sha256: 5de0c107670bec9716c97c31bf94117bb7adb3b340a296b08e1403549d0f0d90
context_sha256: 28ae6622d249669680daeedd79010215008553713c24041ad333e17ea2e297c3
generated_at: 2026-12-19T04:35:09.408494+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/viewport-matrix.spec.ts

## Purpose
A Vitest guard that keeps device sizes defined in exactly one place, `scripts/e2e/viewports.ts`. It reads source text and fails if a size is typed anywhere else in the browser/report tooling, which would let the matrix and individual specs drift apart (e.g. 390 vs 375). It also checks that `index.html`'s meta viewport tag allows zooming. The rationale for the sizes is in `docs/understand/design-system.md`.

## Key elements
- `MATRIX_FILE`: the only file allowed to type a size (`scripts/e2e/viewports.ts`).
- `SEAM_FILE`: the only file allowed to call `cy.viewport` (`tests/support/e2e/apply-viewport.ts`).
- `THIS_FILE`: excluded from scanning because the spec names the forbidden patterns.
- `SIZE_LITERAL`: regex for `width`/`height`/`viewportWidth`/`viewportHeight` followed by a 3–4 digit number.
- `SIZE_PAIR`: regex for a `[w, h]` pair on a line that names a device (viewport, phone, tablet, desktop, screen, size). It requires the device name so pairs like `[403, 404]` status codes don't match.
- `sources(directory)`: recursively lists `.ts` files as repo-relative paths, skipping `node_modules`.
- `SCANNED`: the files checked. It covers `tests/e2e`, `tests/support/e2e`, `tests/support/lighthouse`, `scripts/e2e`, `scripts/lighthouse`, each `src/modules/*/tests` file under an `/e2e/` path, and `cypress.config.ts`. `MATRIX_FILE` and `THIS_FILE` are removed. Unit specs are left out on purpose, since sizes there are fixture data.
- `filesMatching(pattern)`: returns the `SCANNED` files whose text matches a regex.
- Test group `the viewport matrix`:
  - Non-vacuity: `SCANNED` is non-empty and contains `tests/support/e2e/a11y-sweep.ts`.
  - No size literals or device-named pairs outside the matrix.
  - `cy.viewport(` appears only in the seam file.
  - No `REPORT_VIEWPORTS` name appears in `VIEWPORTS`.
- Test group `the meta viewport (index.html)`:
  - The tag has `width=device-width` and `initial-scale=1`.
  - It has no `user-scalable=no` or `user-scalable=0`.
  - `maximum-scale` is at least 5, and an absent cap counts as Infinity. This follows axe's `meta-viewport-large` rule and WCAG 1.4.4.

## Relationships
- Imports `REPORT_VIEWPORTS` and `VIEWPORTS` from `scripts/e2e/viewports.ts`. That file is the matrix the spec protects. It is exempt from the scan, and the spec checks the two exports have no names in common.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor, but this file shows no direct interaction with it.

## Notes
- Paths are resolved from `process.cwd()`, so tests must run from the repo root.
- The checks are regex text scans, not AST analysis. A size written in a form neither regex matches (e.g. a pair on a line with no device-like name) won't be caught.
- `src/modules` is read with `readdirSync`, so every entry there must be a directory with a `tests` folder, or the scan throws.

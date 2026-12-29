---
source: scripts/e2e/viewports.ts
source_sha256: 782bb5ba6cfef8ad14372bdb8683fc2e8704dc714f4c2824cc9bde071a23a3e1
context_sha256: 452b41caad5e9239a1703f0ff19425174155de36f3035a068159cb90b52ec061
generated_at: 2026-12-29T05:48:05.584944+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/viewports.ts

## Purpose
Defines the layout matrix: the device sizes every browser suite lays the app out at. It is pure data, with no `cy` and no DOM, so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. Sizes are defined here and nowhere else. The reasoning behind each band is documented in `docs/build/visual-regression.md`.

## Key elements
- `Viewport` (interface): `width` and `height` in CSS pixels, `touch` (a device class with a coarse pointer), and `why` (a one-line reason the size exists).
- `VIEWPORTS`: the swept matrix, declared `as const satisfies Record<string, Viewport>`:
  - `phone-small`: 320×568, touch. The WCAG 1.4.10 reflow width.
  - `phone`: 390×844, touch. The common phone class, and the width below which the data table stacks rows.
  - `phone-landscape`: 844×390, touch. A short height (sticky bar, dialogs). It also stands in for 200% zoom on a desktop.
  - `tablet`: 1024×768, touch. The band where the nav is collapsed but the grid is wide.
  - `desktop`: 1280×800, no touch. The configured default, and the size of every desktop visual baseline.
- `ViewportName`: the union of `VIEWPORTS` keys.
- `REPORT_VIEWPORTS`: sizes that report tools need but the layout matrix does not sweep. It currently holds `lighthouse-mobile` (412×823, touch), which is Lighthouse's mobile preset.

## Relationships
The graph lists these neighbors as related to this file. The file itself imports nothing, so they are its consumers or related files.
- `cypress.config.ts`: the config file named in the header as an importer.
- `tests/support/e2e/apply-viewport.ts`: the header says `applyViewport` uses the `touch` flag to switch touch emulation.
- `tests/support/e2e/a11y-sweep.ts`, `visual-sweep.ts`, `sweep-state.ts`, `layout-checks.ts`, `design-capture.ts`: Cypress support code for the sweeps.
- `tests/cross-cutting/viewport-matrix.spec.ts`, `tests/e2e/specs/consent.cy.ts`, `tests/e2e/specs/journeys/ac28-my-no-counts-here-too.cy.ts`: specs related to the matrix.
- `scripts/e2e/layout-findings.ts`, `scripts/audit/design-manual/scripts/{capture,capture-matrix,manifest}.ts`: Node report and audit tools.
- `scripts/lighthouse/settings.ts`: the likely consumer of `REPORT_VIEWPORTS` (the Lighthouse mobile size).

## Notes
- Keep this module free of `cy`, DOM and other runtime dependencies, because Node and Vitest consumers import it.
- To add a size, add an entry here with a `why`. Do not hard-code sizes elsewhere.
- `REPORT_VIEWPORTS` sizes are deliberately kept out of `VIEWPORTS` so they are not swept by the layout suites.

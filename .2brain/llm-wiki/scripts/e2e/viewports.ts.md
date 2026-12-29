---
source: scripts/e2e/viewports.ts
source_sha256: 782bb5ba6cfef8ad14372bdb8683fc2e8704dc714f4c2824cc9bde071a23a3e1
context_sha256: cc19b746676ee592bc475b591afc8b33ff24abc4e2176088bc09646a822c9f7d
generated_at: 2026-12-29T05:03:35.717379+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/viewports.ts

## Purpose
Single source of truth for the "layout matrix": the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. Rationale for each size is documented in `docs/build/visual-regression.md`.

## Key elements
- `Viewport` (interface): `width` and `height` in CSS pixels, `touch` (a device class with a coarse pointer; `applyViewport` switches touch emulation for it), and a one-line `why`.
- `VIEWPORTS`: the layout matrix, declared `as const satisfies Record<string, Viewport>`. It has five entries:
  - `phone-small`: 320×568, touch
  - `phone`: 390×844, touch
  - `phone-landscape`: 844×390, touch
  - `tablet`: 1024×768, touch
  - `desktop`: 1280×800, non-touch. This is the configured default, and every desktop visual baseline uses this size.
- `ViewportName`: `keyof typeof VIEWPORTS`.
- `REPORT_VIEWPORTS`: sizes report tools need that the matrix does not sweep. It currently holds only `lighthouse-mobile` (412×823, touch), which is Lighthouse's mobile preset.

## Relationships
The graph lists these files as neighbors. Based on the file's own doc comment, the consumers are the Cypress support code, `cypress.config.ts`, Vitest and Node report tools. Neighbors that fit those groups:
- `cypress.config.ts` and the `tests/support/e2e/*` helpers (`apply-viewport.ts`, `a11y-sweep.ts`, `visual-sweep.ts`, `design-capture.ts`, `layout-checks.ts`, `sweep-state.ts`) are Cypress-side. `applyViewport` is named in this file's comments as the consumer of `touch`.
- Specs such as `tests/cross-cutting/viewport-matrix.spec.ts` and `tests/e2e/specs/consent.cy.ts` are also neighbors.
- Node report tooling is represented by `scripts/audit/design-manual/scripts/*`, `scripts/e2e/layout-findings.ts` and `scripts/lighthouse/settings.ts`. `REPORT_VIEWPORTS` presumably serves the Lighthouse side.

## Notes
- Sizes belong here only. Don't hard-code dimensions elsewhere.
- Keep the file free of `cy`, DOM and other runtime-specific imports, so it stays importable from every environment.
- `phone-landscape` also stands in for 200 % zoom on a desktop.
- `REPORT_VIEWPORTS` is deliberately separate from `VIEWPORTS`, so adding a report-only size does not widen the swept matrix.

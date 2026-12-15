---
source: scripts/e2e/viewports.ts
source_sha256: 782bb5ba6cfef8ad14372bdb8683fc2e8704dc714f4c2824cc9bde071a23a3e1
context_sha256: 7d14456e5e897e2c13196aaba6fe0023c69aecfeda3ab2ca766f36ba9b4cce18
generated_at: 2026-12-14T09:38:33.122394+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/viewports.ts

## Purpose
Single source of truth for the "layout matrix": the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. The file's header says the reasoning behind each size and the band it stands for is documented separately.

## Key elements
- `Viewport` (interface): `width` and `height` in CSS pixels, `touch` (a coarse-pointer device class; `applyViewport` switches touch emulation for it), and `why` (a one-line reason the size exists).
- `VIEWPORTS` (const): the matrix, with one entry per breakpoint band plus two stress sizes:
  - `phone-small`: 320×568, touch (WCAG 1.4.10 reflow width)
  - `phone`: 390×844, touch (the width the data table stacks rows below)
  - `phone-landscape`: 844×390, touch (short height; stands in for 200 % zoom on a desktop)
  - `tablet`: 1024×768, touch (nav collapsed, grid wide)
  - `desktop`: 1280×800, no touch (the configured default; all desktop visual baselines use it)
- `ViewportName` (type): `keyof typeof VIEWPORTS`.
- `REPORT_VIEWPORTS` (const): sizes a report tool needs that the matrix doesn't sweep. It currently holds only `lighthouse-mobile` (412×823, touch), which is Lighthouse's mobile preset.

## Relationships
The neighbor list shows the file is shared by Cypress config, specs, support helpers and Node scripts. I can only confirm from this file's contents that:
- `applyViewport` (`tests/support/e2e/apply-viewport.ts`) uses the `touch` flag to switch touch emulation.
- `cypress.config.ts`, Vitest and Node report tools are named as intended consumers.
- `REPORT_VIEWPORTS` is meant for report tools. The Lighthouse neighbor `scripts/lighthouse/settings.ts` is the likely consumer of `lighthouse-mobile`, but that isn't shown in this file.

## Notes
- Both objects use `as const satisfies Record<string, Viewport>`. Names and literal sizes stay narrowly typed, and every entry is checked against `Viewport`.
- Sizes are defined here only. Add or change a device size in this file rather than hard-coding it elsewhere.
- Keep `REPORT_VIEWPORTS` separate from `VIEWPORTS`. Its sizes are not part of the swept layout matrix.

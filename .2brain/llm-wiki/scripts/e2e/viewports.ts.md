---
source: scripts/e2e/viewports.ts
source_sha256: 782bb5ba6cfef8ad14372bdb8683fc2e8704dc714f4c2824cc9bde071a23a3e1
context_sha256: 7d14456e5e897e2c13196aaba6fe0023c69aecfeda3ab2ca766f36ba9b4cce18
generated_at: 2026-12-14T07:50:46.533964+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/viewports.ts

## Purpose
Single source of truth for the layout matrix: the device sizes every browser suite lays the app out at. It is pure data (no `cy`, no DOM), so Cypress support code, `cypress.config.ts`, Vitest and Node report tools can all import it. The file's module comment points to a separate document for the reasoning behind each size, but that document is not part of this page.

## Key elements
- `Viewport` (interface): `width` and `height` in CSS pixels, `touch` (device class with a coarse pointer, which `applyViewport` uses to switch touch emulation), and `why` (a one-line reason the size exists).
- `VIEWPORTS`: the layout matrix, declared `as const satisfies Record<string, Viewport>`. Entries:
  - `phone-small` — 320×568, touch.
  - `phone` — 390×844, touch.
  - `phone-landscape` — 844×390, touch.
  - `tablet` — 1024×768, touch.
  - `desktop` — 1280×800, non-touch. It is the configured default, and every desktop visual baseline uses this size.
- `ViewportName`: `keyof typeof VIEWPORTS`.
- `REPORT_VIEWPORTS`: sizes report tools need that the matrix does not sweep. It currently holds only `lighthouse-mobile` (412×823, touch), which is Lighthouse's mobile preset.

## Relationships
The file imports nothing. Its neighbors in the dependency graph are consumers:
- `tests/support/e2e/apply-viewport.ts` applies a viewport; the `touch` flag exists for it.
- `cypress.config.ts` is a listed consumer. The `desktop` entry is described as the configured default.
- Sweep and check support under `tests/support/e2e/` (`a11y-sweep.ts`, `visual-sweep.ts`, `design-capture.ts`, `layout-checks.ts`, `sweep-state.ts`) and `tests/cross-cutting/viewport-matrix.spec.ts` run suites across the matrix.
- `scripts/e2e/layout-findings.ts`, the `scripts/audit/design-manual/scripts/*` files (`capture.ts`, `capture-matrix.ts`, `manifest.ts`) and `scripts/lighthouse/settings.ts` are Node-side tools that read the sizes. `REPORT_VIEWPORTS` backs the Lighthouse settings.
- `tests/unit/scripts/e2e/browser-launch.spec.ts` is a Vitest consumer.

## Notes
- Sizes live here and nowhere else, so add or change a size in this file instead of hard-coding dimensions elsewhere.
- Keep the file free of `cy` and DOM references so it stays importable from Node and Vitest.
- `phone-landscape` also stands in for 200% zoom on a desktop.
- `phone` at 390 is the width below which the data table stacks rows.
- `phone-small` at 320 corresponds to the WCAG 1.4.10 reflow width.

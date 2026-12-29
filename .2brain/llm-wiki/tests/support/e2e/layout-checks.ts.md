---
source: tests/support/e2e/layout-checks.ts
source_sha256: e8ba3e08bb95b30a6e3166921a3caf6f3f2ebedc99c45f058a70f0553143aaeb
context_sha256: e2bee0a905727aedcbdd00100389b39da9dc3f282e8c5210a0ecb7cdc5ff5ba9
generated_at: 2026-12-29T06:17:25.851440+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-checks.ts

## Purpose
Cypress support module that runs responsive-layout checks (what a phone, tablet or short screen does to a page that looked fine on desktop). The checks run inside the a11y sweep at each size of the viewport matrix. They work from element geometry instead of waiting for a horizontal scrollbar, because Vuetify sets `html { overflow-x: hidden }`, which clips a too-wide element instead of scrolling to it.

The module is split in two. This file reads the live page synchronously and returns plain data (`collectLayoutFindings`). The page-independent rules live in `scripts/e2e/layout-findings.ts` so Vitest can test them. These rules cover what blocks, how a case accepts a finding, and how a failure reads. Algorithms, thresholds and the false-positive table are documented in `docs/build/layout-sweep.md`.

## Key elements
- **Cypress `Chainable` augmentation** (`declare global`) adds three custom commands:
  - `checkLayout(label, options)` runs the layout checks, records every finding to `reports/a11y/<spec>.layout.json`, and fails on the blocking ones.
  - `checkFocusWalk(label, options)` walks the first Tab stops. It fails when a focused element is fully hidden by a fixed or sticky box (WCAG 2.4.11) or shows no focus indicator. It records findings to the same report.
  - `checkTargetComfort(label)` runs axe's `target-size` rule at 44 px with the WCAG 2.5.8 spacing allowance, and fails on its findings.
- **`CheckLayoutOptions`** has `viewport`, `checks?`, `mode?` (text treatment, default `normal`), `allow?` (per-case allowances) and `narrow?` (also runs the input-font and scroll-x checks, true below 600 px).
- **`CheckFocusWalkOptions`** has `viewport` and `allow?`.
- **`describeElement(element)`** (exported) builds a source-findable path. It uses the id unless Vuetify generated it (`GENERATED_ID`). Otherwise it uses the nearest `data-test` or landmark (`main, header, nav, [role=dialog]`), followed by up to three `tag.class[:nth-of-type]` steps.
- **Constants:** `LAYOUT_REPORT_TASK` (`'recordLayoutFindings'`), `TOLERANCE` (1 px), `MAX_NAMED` (10), `TEXT_LENGTH` (40), `CONTROL_SELECTOR`, `WIDGET_ROOT`, and `NON_TEXT_INPUT`.
- **Internal helpers:**
  - `boxOf` and `textOf` extract a rounded box and a truncated label.
  - `toFinding` converts a `Hit` into a `LayoutFinding`, with severity defaulting to `blocking`.
  - `inHiddenSubtree`, `isVisuallyHidden`, `countable` and `candidates` filter out elements that are hidden or screen-reader-only (aria-hidden, inert, inactive overlays and drawers, tooltips, 1 px or clipped boxes, and non-rendered tags).
  - `inScrollContainer` detects ancestors that scroll sideways.
  - `findOverflow` reports elements past the viewport's right or left edge. It skips fixed elements and anything inside a sideways-scrolling container. Only the topmost escaping element is named, at most 10, with the rest counted as "+N more". If nothing is named but the document is wider than the viewport, it falls back to a page-level finding.

## Relationships
- **`scripts/e2e/layout-findings.ts`**: supplies the shared rules and types. These include `applyAllowances`, `blockingFindings`, `focusVisibility`, `gateMessage`, `TEXT_200_CSS` and `TEXT_SPACING_CSS` (text-mode styles), and the `LayoutFinding`, `LayoutAllowance`, `LayoutCheckId`, `FocusCheckId` and `LayoutMode` types.
- **`scripts/e2e/viewports.ts`**: provides the `ViewportName` type used in the options.
- **`tests/support/e2e/layout-task.ts`**: provides `LayoutRecordRequest`, the payload for the `recordLayoutFindings` task. That task is registered in `cypress.config.ts` and writes the JSON report.
- **`tests/support/e2e/commands.ts`**: provides `waitForTransitions`.
- **`tests/support/stub.ts`**: provides `asStub`.
- **`tests/support/e2e/a11y-sweep.ts`**: the sweep that runs these checks at each matrix size.
- **`tests/e2e/specs/layout-checks.cy.ts`**: the spec that exercises these commands.
- **`tests/support/e2e/e2e.ts`**: part of the e2e support entry point. The visible part of this file does not show how the two connect.
- **`scripts/tailwind-build.ts`**: listed as a graph neighbor. The visible part of this file does not show how they interact.

## Notes
- Layout width is judged against `clientWidth`, never `innerWidth`, so the scrollbar is excluded.
- Class checks use `closest`/`matches` and cast to `HTMLElement` instead of `instanceof`, because `instanceof` fails across the app window's realm.
- Hidden-from-everyone elements (`aria-hidden`, `inert`, inactive overlays and drawers, tooltips) are never reported.
- Sub-pixel rounding is absorbed by the 1 px `TOLERANCE`.

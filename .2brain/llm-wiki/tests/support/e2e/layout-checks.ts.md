---
source: tests/support/e2e/layout-checks.ts
source_sha256: 7652c98da4cb7193515b9933d36f375b83f6be3cd33f996afed2a8f809398705
context_sha256: e2bee0a905727aedcbdd00100389b39da9dc3f282e8c5210a0ecb7cdc5ff5ba9
generated_at: 2026-12-14T08:48:36.990534+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-checks.ts

## Purpose
Cypress layout checks that catch what a phone, tablet or short screen does to a page that looks fine on desktop. They run inside the a11y sweep at each size of the viewport matrix. Because Vuetify sets `html { overflow-x: hidden }`, a too-wide element is clipped rather than scrolled to, so the checks read each element's geometry and name the one that escapes, instead of waiting for a scrollbar.

## Key elements
- `cy.checkLayout(label, options)`: custom command. Runs the layout checks on the current page, records every finding to `reports/a11y/<spec>.layout.json`, and fails on the blocking ones.
- `cy.checkFocusWalk(label, options)`: walks the first Tab stops. Fails when a focused element is entirely hidden by a fixed or sticky box (WCAG 2.4.11) or shows no focus indicator. Records findings in the same report.
- `cy.checkTargetComfort(label)`: runs axe's `target-size` rule at the 44 px comfort tier (WCAG 2.5.8 spacing allowance, not 2.5.5) and fails on its findings.
- `CheckLayoutOptions` / `CheckFocusWalkOptions`: option types. `viewport` is required. `checks`, `mode`, `allow` and `narrow` are optional on `checkLayout`. `narrow` turns on the input-font and scroll-x checks, intended for widths below 600 px. `allow` is optional on `checkFocusWalk`.
- `describeElement(element)`: exported. Builds a stable source-findable path: an id (unless Vuetify-generated, matching `v-<n>`), else the nearest `data-test`, else the nearest landmark, then up to three `tag.class[:nth-of-type]` steps.
- `collectLayoutFindings`: synchronous collector that reads the live page and returns plain data (its body is outside the visible excerpt).
- Internal helpers:
  - `boxOf`, `textOf` (40 chars) and `toFinding` build finding data.
  - `candidates`, `countable`, `inHiddenSubtree` and `isVisuallyHidden` filter out `aria-hidden`/`inert` content, inactive overlays and drawers, tooltips, 1 px or clipped sr-only elements, and non-rendered tags.
  - `inScrollContainer` and `findOverflow` implement the overflow check. They report only the outermost escaping element per container, skip `position: fixed` and elements inside sideways-scrolling ancestors, and fall back to the `<html>` element when `scrollWidth` exceeds the viewport.
- Constants: `TOLERANCE` (1 px), `MAX_NAMED` (10 named escapes, the rest counted as "+N more"), `CONTROL_SELECTOR`, `WIDGET_ROOT`, `GENERATED_ID`, `NON_TEXT_INPUT`, and the task name `recordLayoutFindings`.

## Relationships
- `scripts/e2e/layout-findings.ts`: holds the Cypress-free rules that Vitest can test. This file imports `TEXT_200_CSS`, `TEXT_SPACING_CSS`, `applyAllowances`, `blockingFindings`, `focusVisibility`, `gateMessage` and the `LayoutFinding`, `LayoutAllowance`, `LayoutCheckId`, `FocusCheckId` and `LayoutMode` types from it. The split is that this file collects data and that one decides what blocks.
- `scripts/e2e/viewports.ts`: supplies the `ViewportName` type used in the options.
- `tests/support/e2e/layout-task.ts`: supplies the `LayoutRecordRequest` type for the `recordLayoutFindings` task.
- `tests/support/e2e/commands.ts`: supplies `waitForTransitions`.
- `tests/support/stub.ts`: supplies `asStub`.
- `tests/support/e2e/a11y-sweep.ts`: the sweep that invokes these checks at each matrix size.
- `tests/e2e/specs/layout-checks.cy.ts`: the spec that exercises these commands.
- `scripts/tailwind-build.ts` and `tests/support/e2e/e2e.ts`: related in the graph, but no direct interaction is visible in the shown portion.

## Notes
- Page width is judged by `clientWidth`, never `innerWidth`, so the scrollbar is excluded.
- Edge comparisons allow 1 px of slack for sub-pixel rounding.
- `dataset` is read through an `HTMLElement` cast rather than `instanceof`, because `instanceof` fails across the app window's realm.
- The module header says the algorithms, thresholds and false-positive table are documented in a separate layout-sweep doc.
- The commands are added by merging into Cypress's global `Chainable` interface.

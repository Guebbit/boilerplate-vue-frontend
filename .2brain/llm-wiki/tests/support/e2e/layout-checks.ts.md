---
source: tests/support/e2e/layout-checks.ts
source_sha256: 7652c98da4cb7193515b9933d36f375b83f6be3cd33f996afed2a8f809398705
context_sha256: e2bee0a905727aedcbdd00100389b39da9dc3f282e8c5210a0ecb7cdc5ff5ba9
generated_at: 2026-12-14T11:58:24.742016+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-checks.ts

## Purpose
Cypress support module that runs responsive-layout checks on a page at each size of the viewport matrix. It catches what a phone, tablet or short screen does to a page that looked fine on desktop. It runs inside the a11y sweep. Because Vuetify sets `html { overflow-x: hidden }`, a too-wide element is clipped rather than scrolled to, so the checks read element geometry and name the element that escapes. They don't wait for a scrollbar.

## Key elements
- `cy.checkLayout(label, options)`: custom command (declared in the global `Cypress.Chainable`). It runs the layout checks on the current page, records every finding to `reports/a11y/<spec>.layout.json`, and fails on the blocking ones.
- `cy.checkFocusWalk(label, options)`: custom command. It walks the first Tab stops. It fails if a focused element is fully hidden by a fixed or sticky box (WCAG 2.4.11) or shows no focus indicator. Findings go to the same layout report.
- `cy.checkTargetComfort(label)`: custom command. It runs axe's `target-size` rule at the 44 px comfort tier, using the WCAG 2.5.8 spacing allowance. It is not WCAG 2.5.5.
- `CheckLayoutOptions`: `viewport`, optional `checks`, `mode`, `allow` and `narrow`. `narrow` adds the input-font and scroll-x checks and is meant for widths below 600 px.
- `CheckFocusWalkOptions`: `viewport` and optional `allow`.
- `describeElement(element)`: exported. It builds a stable, source-findable path to an element. It uses the id unless Vuetify generated it, else the nearest `data-test`, else the nearest landmark, then up to three `tag.class[:nth-of-type]` steps.
- `collectLayoutFindings`: described in the header as the synchronous collector that reads the live page and returns plain data. Its body is past the visible part of the file.
- Internal helpers:
  - `boxOf`, `textOf` and `toFinding` turn a hit into a `LayoutFinding` with a rounded rect and text cut to 40 characters.
  - `inHiddenSubtree`, `isVisuallyHidden`, `countable` and `candidates` filter out elements that are hidden from everyone or only visually hidden (sr-only).
  - `inScrollContainer` and `findOverflow` implement the overflow check. They find elements past the viewport edge, report only the outermost escaping element, cap the report at 10 named hits plus a "+N more" count, and add a page-level hit if `scrollWidth` exceeds the width.
- Constants: `TOLERANCE` (1 px), `MAX_NAMED` (10), `TEXT_LENGTH` (40), `CONTROL_SELECTOR`, `WIDGET_ROOT`, `GENERATED_ID` and `NON_TEXT_INPUT`.

## Relationships
- `scripts/e2e/layout-findings.ts`: holds the rules that need no page, so Vitest can test them. They cover what blocks, how a case accepts a finding (`applyAllowances`, `blockingFindings`), and how a failure reads (`gateMessage`). It also supplies the text-mode CSS (`TEXT_200_CSS`, `TEXT_SPACING_CSS`), `focusVisibility`, and the types `LayoutFinding`, `LayoutCheckId`, `LayoutMode`, `LayoutAllowance` and `FocusCheckId`.
- `scripts/e2e/viewports.ts`: provides the `ViewportName` type for the size matrix.
- `tests/support/e2e/layout-task.ts`: provides the `LayoutRecordRequest` type. It goes with the Node-side `recordLayoutFindings` task, whose name `LAYOUT_REPORT_TASK` shares.
- `tests/support/e2e/commands.ts`: provides `waitForTransitions`.
- `tests/support/stub.ts`: provides `asStub`.
- `tests/support/e2e/a11y-sweep.ts`: the caller. The checks run inside the sweep at each matrix size.
- `tests/e2e/specs/layout-checks.cy.ts` and `tests/support/e2e/e2e.ts`: related through the dependency graph. The visible part of the file doesn't show how they interact.
- `scripts/tailwind-build.ts`: related through the graph. The visible part shows no direct use.

## Notes
- Widths are judged against `clientWidth`, never `innerWidth`, so the scrollbar is excluded.
- `describeElement` casts the anchor to `HTMLElement` instead of using `instanceof`, because that check fails across the app window's realm.
- Fixed-position elements and elements inside a horizontally scrolling ancestor are not reported as overflow.

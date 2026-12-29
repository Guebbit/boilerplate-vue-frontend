---
source: tests/support/e2e/layout-checks.ts
source_sha256: e8ba3e08bb95b30a6e3166921a3caf6f3f2ebedc99c45f058a70f0553143aaeb
context_sha256: e2bee0a905727aedcbdd00100389b39da9dc3f282e8c5210a0ecb7cdc5ff5ba9
generated_at: 2026-12-29T05:14:50.748159+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/layout-checks.ts

## Purpose
Cypress support module holding the layout checks for the a11y sweep: what a phone, tablet or short screen does to a page that looked fine on desktop. Because Vuetify sets `html { overflow-x: hidden }`, a too-wide element is clipped rather than scrolled to, so the checks read element geometry and name the offending element instead of waiting for a scrollbar. It runs inside `a11y-sweep.ts` at each size of the viewport matrix.

The work is split in two. `collectLayoutFindings` reads the live page synchronously and returns plain data. The page-independent rules (what blocks, how allowances are applied, how a failure reads) live in `scripts/e2e/layout-findings.ts` so Vitest can test them. Algorithms, thresholds and the false-positive table are documented in `docs/build/layout-sweep.md`.

## Key elements
- `cy.checkLayout(label, options)`: a custom command, declared by augmenting `Cypress.Chainable`. It runs the layout checks on the current page, records every finding to `reports/a11y/<spec>.layout.json`, and fails on the blocking ones.
- `cy.checkFocusWalk(label, options)`: a custom command that walks the first Tab stops. It fails when a focused element is entirely hidden by a fixed or sticky box (WCAG 2.4.11) or shows no focus indicator. It records findings to the same report.
- `cy.checkTargetComfort(label)`: a custom command that runs axe's `target-size` rule at the 44 px comfort tier, with the WCAG 2.5.8 spacing allowance. It is not WCAG 2.5.5.
- `CheckLayoutOptions`: `viewport`, optional `checks`, `mode`, `allow`, and `narrow`. `narrow` adds the input-font and scroll-x checks and is meant for widths below 600 px.
- `CheckFocusWalkOptions`: `viewport` and optional `allow`.
- `describeElement(element)`: exported. It builds a stable, source-findable path. It uses an id unless Vuetify generated it, else the nearest `data-test`, else the nearest landmark (`main`, `header`, `nav`, `[role=dialog]`). It then appends up to three `tag.class[:nth-of-type]` steps.
- `toFinding`, `boxOf`, `textOf`: turn a `Hit` into a `LayoutFinding`. They give a rounded box, a selector, and text of up to 40 characters taken from `aria-label` or `textContent`.
- `candidates`, `countable`, `inHiddenSubtree`, `isVisuallyHidden`: choose which elements may be reported. They skip `aria-hidden` and `inert` subtrees, inactive overlays and drawers, tooltips, 1 px or clipped screen-reader-only elements, and non-rendered tags.
- `findOverflow`: finds elements whose edges pass the viewport width. It skips `position: fixed` elements and anything inside a horizontally scrolling ancestor. It reports only the outermost escaping element, capped at `MAX_NAMED` (10) with the rest counted. If no element is found but the document `scrollWidth` is wider than the viewport, it reports the `documentElement`.
- Constants: `TOLERANCE` (1 px), `MAX_NAMED`, `TEXT_LENGTH`, `CONTROL_SELECTOR`, `WIDGET_ROOT`, `GENERATED_ID`, `NON_TEXT_INPUT`, and `LAYOUT_REPORT_TASK` (`'recordLayoutFindings'`).

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies the shared types (`LayoutFinding`, `LayoutAllowance`, `LayoutCheckId`, `FocusCheckId`, `LayoutMode`) and the rules and constants this file uses. These include `applyAllowances`, `blockingFindings`, `focusVisibility`, `gateMessage`, `TEXT_200_CSS` and `TEXT_SPACING_CSS`.
- `scripts/e2e/viewports.ts`: provides the `ViewportName` type that names the report entry and the allowances.
- `tests/support/e2e/commands.ts`: provides `waitForTransitions`.
- `tests/support/e2e/layout-task.ts`: provides the `LayoutRecordRequest` type for the `recordLayoutFindings` task. That task is registered in `cypress.config.ts`.
- `tests/support/stub.ts`: provides `asStub`.
- `tests/support/e2e/a11y-sweep.ts`: runs these checks at each size of the matrix.
- `tests/e2e/specs/layout-checks.cy.ts`: the spec that exercises these commands.
- `tests/support/e2e/e2e.ts`: the e2e support entry. The visible part of this file does not show how the two connect.
- `scripts/tailwind-build.ts`: the visible part of this file does not show how the two connect.

## Notes
- The viewport width used for judging is the page's `clientWidth` (scrollbar excluded), never `innerWidth`.
- Edge comparisons allow 1 px of slack for sub-pixel rounding.
- Vuetify-generated ids (`…v-<n>`) are ignored when naming elements because they change on every load.
- `describeElement` reads `dataset` through an `HTMLElement` cast instead of an `instanceof` check, because `instanceof` fails across the app window's realm.
- Screen-reader-only detection covers the legacy `clip: rect(0px, 0px, 0px, 0px)` that Tailwind's `sr-only` uses, as well as `clip-path: inset(50%…)`.

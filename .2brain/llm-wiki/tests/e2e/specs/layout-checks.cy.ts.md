---
source: tests/e2e/specs/layout-checks.cy.ts
source_sha256: 762d2186971b7952ff1b73ff5b2f42f8325afa3cd48fceff4c30da819e80302d
context_sha256: dd88ecac8ec0304f9c0de2476eee841fa28cc9d18ba4e263eea3f99c95cb019c
generated_at: 2026-12-14T08:44:36.494537+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/layout-checks.cy.ts

## Purpose
A Cypress spec that tests the layout checks themselves. It plants deliberately broken (or only superficially suspicious) markup into the `/en` page at the `phone-small` viewport. Each positive case checks that a check names the planted fault. Each negative case checks that a check stays silent on something that only looks wrong. The file's header comment gives the rationale: a check that has never failed has never been shown to work.

## Key elements
- `plant(html)`: appends a `div#plant` holding the given markup to `document.body`.
- `findingsOf(checks, extra)`: runs `collectLayoutFindings` on the current window. `extra` accepts `narrow` and `mode` (`'normal'` or `'text-spacing'`).
- `focusFindings()`: runs `collectFocusFindings` on the current window to walk the first Tab stops.
- `about(findings, fragment)`: filters findings to those whose `selector` contains `fragment`.
- `beforeEach`: visits `/en`, waits for an `h1`, then calls `applyViewport('phone-small')`.
- `describe('catch what is wrong')` cases:
  - `overflow`: an element wider than the screen, reported as blocking with `> viewport` in the detail.
  - `raw-text`: `NaN` and message keys are flagged, with the key blocking. `<code>`, `translate="no"` ids and domains are not.
  - `clipped`: text cut off by a fixed width is blocking. A separate case shows a line is cut only under text spacing, using an injected stylesheet.
  - `covered`:
    - a button under a fixed bar names the covering element.
    - a control hidden inside an unscrollable box is called "unreachable", and the box's `scrollLeft` stays 0 afterwards.
  - `input-font`: a field under 16px is flagged only when `narrow: true`.
  - `overlay-fit`: an open `v-navigation-drawer` wider than the screen is flagged.
- `describe('say nothing about what only looks wrong')` cases:
  - screen-reader-only spans, `aria-hidden` boxes, skip links and closed drawers produce no findings.
  - a control past the edge of a scrollable box gets no `covered` finding, and the box's `scrollTop` is left at 0.
  - ellipsis text is ignored, and an intentionally scrolling table yields only an `advisory` `scroll-x` finding.
- `describe('the focus walk')`: uses `tabindex="1"` so the planted field is first in Tab order.
  - `focus-obscured` is blocking, with "entirely hidden by" and the bar's name, when a sticky bar fully covers the field.
  - `focus-obscured` is only advisory when the bar covers half of the field.
  - A further case on a focused control that draws no focus indicator begins here, and its content is not shown.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies the `LayoutCheckId` and `LayoutFinding` types, imported as types only.
- `tests/support/e2e/layout-checks.ts`: supplies `collectLayoutFindings` and `collectFocusFindings`, the code under test.
- `tests/support/e2e/apply-viewport.ts`: supplies `applyViewport`, which sets the `phone-small` viewport in `beforeEach`.
- `tests/support/e2e/sweep-state.ts`: `switchToDarkTheme` is imported from here. Its use is not visible in the shown portion of the file.

## Notes
- The file starts with `// requires-module: none`.
- Assertions rely on `data-test` attributes planted in the fixtures, and `about` matches on selector fragments such as `plant-wide`.
- Several cases also assert that the collector leaves the page unchanged. They check that scroll offsets stay at 0 after the check runs.

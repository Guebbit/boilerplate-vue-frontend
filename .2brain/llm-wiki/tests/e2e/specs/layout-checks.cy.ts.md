---
source: tests/e2e/specs/layout-checks.cy.ts
source_sha256: 762d2186971b7952ff1b73ff5b2f42f8325afa3cd48fceff4c30da819e80302d
context_sha256: dd88ecac8ec0304f9c0de2476eee841fa28cc9d18ba4e263eea3f99c95cb019c
generated_at: 2026-12-14T11:53:10.651639+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/layout-checks.cy.ts

## Purpose
A Cypress spec that tests the layout checks themselves. It plants deliberately broken fixtures into the live app shell and expects each check to name the problem. It also plants fixtures that only look broken, such as a screen-reader-only span or a table that scrolls on purpose, and expects no findings for them. The idea is that a check which has never failed has never been shown to work.

## Key elements
- `plant(html)`: appends a `div#plant` holding the given markup to `document.body`.
- `findingsOf(checks, extra)`: runs `collectLayoutFindings` on the current page with the given `LayoutCheckId[]`. `extra` can set `narrow` and `mode` (`'normal'` or `'text-spacing'`).
- `focusFindings()`: runs `collectFocusFindings`, which walks the first Tab stops.
- `about(findings, fragment)`: keeps the findings whose `selector` contains `fragment`. Fixtures are identified by `data-test="plant-*"` or by id.
- `beforeEach`: visits `/en`, waits for `h1`, and calls `applyViewport('phone-small')`.
- Test groups:
  - **catch what is wrong**:
    - an element wider than the viewport (`overflow`, blocking);
    - raw text (`NaN`, message keys) while ignoring `<code>`, `translate="no"` and domain-like text (`raw-text`);
    - clipped text (`clipped`);
    - a control covered by a fixed bar (`covered`);
    - a control that is unreachable inside a non-scrollable box, which is restored afterwards;
    - an input font under 16px at narrow widths only (`input-font`);
    - an open drawer wider than the screen (`overlay-fit`);
    - a line cut off only under text-spacing mode.
  - **say nothing about what only looks wrong**:
    - screen-reader-only spans, `aria-hidden` boxes, skip links and closed drawers;
    - a control past the edge of a box the user can scroll, which must leave `scrollTop` at 0;
    - ellipsis text, plus a deliberately scrolling container that gets only an `advisory` `scroll-x` finding.
  - **the focus walk**:
    - `focus-obscured` is `blocking` when a sticky bar hides a focused field entirely;
    - it is `advisory` when the bar covers only part of the field;
    - a further case, for a focused control that draws no focus indicator, is cut off in the source I was given.

## Relationships
- `scripts/e2e/layout-findings.ts`: this spec imports the `LayoutCheckId` and `LayoutFinding` types from it. The assertions use their fields: `check`, `severity`, `detail` and `selector`.
- `tests/support/e2e/layout-checks.ts`: provides `collectLayoutFindings` and `collectFocusFindings`, the code under test.
- `tests/support/e2e/apply-viewport.ts`: `applyViewport` sets the `phone-small` viewport before each test.
- `tests/support/e2e/sweep-state.ts`: this spec imports `switchToDarkTheme`. The part of the file I can see doesn't show it being used.

## Notes
- The file header has `// requires-module: none`.
- Several cases check that the collector leaves the page unchanged. After the unreachable-control checks, scroll positions are back at 0.
- The planted focus fields use `tabindex="1"` so the walk reaches them first.
- Fixtures use `z-index:99999` fixed elements to cover other fixtures.

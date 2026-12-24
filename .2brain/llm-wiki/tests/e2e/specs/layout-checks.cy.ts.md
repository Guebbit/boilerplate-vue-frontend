---
source: tests/e2e/specs/layout-checks.cy.ts
source_sha256: 762d2186971b7952ff1b73ff5b2f42f8325afa3cd48fceff4c30da819e80302d
context_sha256: e4df1bfb5f956dec1c2a438f5c22be16b48e622209e7365c746f64b64ecfc4d2
generated_at: 2026-12-24T23:24:35.445549+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/layout-checks.cy.ts

## Purpose
A Cypress spec that tests the layout checks themselves. Each case plants a fixture into the live `/en` page and asserts that the matching check reports it. Negative cases plant things that only look wrong and assert the checks stay silent. The aim is to show that each check can fail.

## Key elements
- `plant(html)`: appends a `div#plant` holding the given markup to `document.body`.
- `findingsOf(checks, extra)`: runs `collectLayoutFindings` on the current window. `extra` accepts `narrow` and `mode` (`'normal'` or `'text-spacing'`).
- `focusFindings()`: runs `collectFocusFindings` to walk the first Tab stops.
- `about(findings, fragment)`: filters findings to those whose `selector` contains `fragment`.
- `beforeEach`: visits `/en`, waits for an `h1`, and applies the `phone-small` viewport.
- `describe('catch what is wrong')`: positive cases:
  - `overflow`: an element wider than the screen.
  - `raw-text`: `NaN` and a bare message key are flagged. `<code>`, `translate="no"` ids and domains are not.
  - `clipped`: text cut off by a fixed width.
  - `covered`: a button under a fixed bar, plus a control that is unreachable inside an unscrollable box. The box's `scrollLeft` must be 0 afterwards.
  - `input-font`: a field under 16px is flagged when `narrow` is true and ignored when it is false.
  - `overlay-fit`: an open drawer wider than the screen.
  - `clipped` under `text-spacing`: a line is cut only after spacing styles are injected.
- `describe('say nothing about what only looks wrong')`: negative cases:
  - A screen-reader-only span, an `aria-hidden` box, a skip link and a closed drawer produce no `overflow`, `clipped`, `covered` or `overlay-fit` findings.
  - A control past the edge of a scrollable box is not reported. The box's `scrollTop` must be 0 afterwards.
  - Ellipsis text is not reported. A deliberately scrolling table yields only an `advisory` `scroll-x`.
- `describe('the focus walk')`: `focus-obscured` cases using `tabindex="1"` fields:
  - A field fully hidden by a sticky bar is `blocking` and its detail names the bar.
  - A field half covered is `advisory`.
  - A further case, about a focused control that shows no focus indicator, is cut off in the file excerpt.

## Relationships
- `scripts/e2e/layout-findings.ts`: supplies the `LayoutCheckId` and `LayoutFinding` types used to type check lists and findings.
- `tests/support/e2e/layout-checks.ts`: provides `collectLayoutFindings` and `collectFocusFindings`, the code under test.
- `tests/support/e2e/apply-viewport.ts`: `applyViewport('phone-small')` sets the viewport before each test.
- `tests/support/e2e/sweep-state.ts`: `switchToDarkTheme` is imported. Its use is not visible in the shown part of the file.
- `scripts/audit/ui-guidelines/register.yaml`: a graph neighbor. No direct interaction appears in the shown content.

## Notes
- The header declares `// requires-module: none`.
- Assertions check severity (`blocking` or `advisory`) and substrings of `detail`, not just the presence of a finding.
- Fixtures use `data-test="plant-*"` attributes, and the cases select findings by those names.
- Cases that scroll or inspect boxes also assert the scroll position is restored.

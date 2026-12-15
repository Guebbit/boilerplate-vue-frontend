---
source: scripts/e2e/layout-findings.ts
source_sha256: a5d1fcd48c0e21a46d5a27c430e00de95be9a3a87b0e6a8cab7a2b9aaaa19f66
context_sha256: 3faec27b8ae9703f858988740d5e90710e550eb248bfc7aa377284b30b7545aa
generated_at: 2026-12-15T05:15:15.452991+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/layout-findings.ts

## Purpose
Holds the browser-free rules of the layout sweep: the shape of a finding, which findings block a run, how a case accepts one, and how a failure message reads. The DOM-facing collector lives in `tests/support/e2e/layout-checks.ts`, and this file judges what it produces. The split keeps the rules unit-testable without a DOM.

## Key elements
- **Types**
  - `LayoutCheckId`: `overflow`, `overlay-fit`, `clipped`, `covered`, `input-font`, `scroll-x`, `raw-text`.
  - `FocusCheckId`: `focus-obscured`, `focus-indicator`. These are the focus walk's checks, run apart from the layout checks.
  - `LayoutMode`: `normal`, `text-spacing` or `text-200`.
  - `LayoutFinding`: plain data (check, mode, severity `blocking`/`advisory`, selector, text, detail, rect, optional `allowed` reason). No DOM node survives into a finding.
  - `LayoutAllowance`: accepts one element for one check, with a reason and optional `viewports`.
  - `LayoutCaseOptions`: `only` (narrows the sizes) and `allow` (a list of allowances).
- **`assertReason` / `assertCaseOptions`**: throw if a reason is under 20 characters or starts with todo/fixme/temp. They validate `only` and each `allow` entry, so a bad reason fails when the spec is collected.
- **`applyAllowances`**: sets `allowed` on findings that match an allowance by check, selector and viewport. Accepted findings stay in the list so they still reach the report.
- **`blockingFindings`**: keeps findings that are `blocking` and have no `allowed`.
- **`gateMessage`**: builds the failure text `[layout <label> @ <viewport>] N blocking finding(s):`, followed by one line per finding. It is shaped like the axe gate's message.
- **`sizesFor`**: returns the matrix sizes a case runs at, in matrix order, filtered by `only`.
- **`focusVisibility`**: maps sampled points to `hidden` (none seen), `partly-hidden` (some seen) or `visible`. Only an entirely hidden element fails WCAG 2.4.11 (AA). A partly hidden one is advisory (2.4.12, AAA).
- **`TEXT_SPACING_CSS`, `TEXT_200_CSS`**: the CSS injected for the WCAG 1.4.12 text-spacing mode and an approximation of Chrome's 200% font setting.
- **`TEXT_MODE_AT`**: sets which extra text mode each size gets: `desktop` gets `text-200` and `phone` gets `text-spacing`.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- `tests/support/e2e/layout-checks.ts` holds `collectLayoutFindings`, which produces the findings this file judges.
- `tests/unit/scripts/e2e/layout-findings.spec.ts` unit-tests these rules.
- `tests/e2e/specs/layout-checks.cy.ts`, `tests/support/e2e/layout-task.ts` and `tests/support/e2e/a11y-sweep.ts` are graph neighbors. The file content does not show how they use it, except that `gateMessage` mirrors the axe gate's format.

## Notes
- Allowances are per element and per check, never for a whole check (D2.8).
- Selector matching is exact, or the pattern followed by `.`, a space or `[`. The `allowance.selector` doc comment lists only space and `.`, but `selectorMatches` also accepts `[`.
- The file's own comments point to a layout-sweep document for what each check means and for the opt-out rules. Error messages from `assertReason` cite its `#opting-out` section.

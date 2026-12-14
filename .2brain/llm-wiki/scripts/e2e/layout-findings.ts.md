---
source: scripts/e2e/layout-findings.ts
generated_at: 2026-12-14T07:47:43.881430+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/layout-findings.ts

## Purpose
Holds the browser-free rules of the layout sweep: what a layout finding is, which findings block a run, how a test case accepts a finding, and how a failure message reads. It is kept apart from the DOM-touching collector so these rules can be unit tested without a page.

## Key elements
- **Types**: `LayoutCheckId` (`overflow`, `overlay-fit`, `clipped`, `covered`, `input-font`, `scroll-x`, `raw-text`), `FocusCheckId` (`focus-obscured`, `focus-indicator`), `LayoutMode` (`normal`, `text-spacing`, `text-200`).
- **`LayoutFinding`**: plain-data record of one problem (check, mode, severity `blocking`/`advisory`, selector, text, detail, rect, optional `allowed` reason). It holds no DOM nodes.
- **`LayoutAllowance`** and **`LayoutCaseOptions`**: a case's per-element, per-check acceptance (optionally limited to some viewports) and its `only` viewport restriction.
- **`assertReason` / `assertCaseOptions`**: throw if an `only` or `allow` reason is under 20 characters or starts with todo/fixme/temp. The error message points to an opt-out docs anchor (`docs/build/layout-sweep.md#opting-out`).
- **`applyAllowances`**: sets `allowed` on findings that match an allowance by check, selector and viewport. Accepted findings stay in the list.
- **`blockingFindings`**: keeps findings that are `blocking` and have no `allowed` reason.
- **`gateMessage`**: builds the failure text `[layout <label> @ <viewport>] N blocking finding(s):` followed by one `check (mode) — selector — detail` line per finding.
- **`sizesFor`**: returns the matrix sizes a case runs, filtered by `only` and kept in matrix order.
- **`focusVisibility`**: maps sampled-point counts to `visible`, `partly-hidden` or `hidden`.
- **`TEXT_SPACING_CSS` / `TEXT_200_CSS`**: CSS injected for the WCAG 1.4.12 text-spacing mode and an approximated 200% font-size mode.
- **`TEXT_MODE_AT`**: sets the extra text mode per size: `desktop` gets `text-200` and `phone` gets `text-spacing`.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- Its module doc names `collectLayoutFindings` in `tests/support/e2e/layout-checks.ts` as the browser-side producer of the findings judged here.
- `tests/unit/scripts/e2e/layout-findings.spec.ts` is the unit test for these rules.
- `tests/e2e/specs/layout-checks.cy.ts`, `tests/support/e2e/a11y-sweep.ts` and `tests/support/e2e/layout-task.ts` are graph neighbors. The file's content does not show how they use it, other than that `gateMessage` is "shaped like the axe gate's".

## Notes
- Selector matching is exact, or a prefix followed by `.`, a space or `[`. The `LayoutAllowance.selector` comment mentions only a space or `.`, but the code also accepts `[`.
- Allowances are per element and per check, never for a whole check (D2.8).
- `focusVisibility` is `hidden` only when no sampled point shows the element. This matches WCAG 2.4.11 (AA). A partly hidden element is the advisory 2.4.12 (AAA) case.
- Bad reasons throw when the spec is collected, not when it runs.

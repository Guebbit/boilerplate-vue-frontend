---
source: scripts/e2e/layout-findings.ts
source_sha256: a5d1fcd48c0e21a46d5a27c430e00de95be9a3a87b0e6a8cab7a2b9aaaa19f66
context_sha256: 3faec27b8ae9703f858988740d5e90710e550eb248bfc7aa377284b30b7545aa
generated_at: 2026-12-19T06:02:08.220444+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/layout-findings.ts

## Purpose
Holds the layout sweep's rules that need no browser. These rules cover what a finding is, which findings block a run, how a case accepts one, and how a failure message reads. The DOM-facing collector (`collectLayoutFindings` in `tests/support/e2e/layout-checks.ts`) produces findings, and this file judges them. The split keeps the rules unit-testable without a DOM.

## Key elements
- **Types**
  - `LayoutCheckId`: `overflow`, `overlay-fit`, `clipped`, `covered`, `input-font`, `scroll-x`, `raw-text`.
  - `FocusCheckId`: `focus-obscured`, `focus-indicator`. These are the focus-walk checks, run apart from the layout checks.
  - `LayoutMode`: `normal`, `text-spacing` or `text-200`.
  - `LayoutFinding`: plain data with `check`, `mode`, `severity` (`blocking` or `advisory`), `selector`, `text`, `detail`, `rect` and an optional `allowed` reason.
  - `LayoutAllowance`: accepts one selector for one check, with a reason and optional `viewports`.
  - `LayoutCaseOptions`: `only` (restrict the sizes) and `allow` (a list of allowances).
- `assertReason` / `assertCaseOptions`: throw if a reason is shorter than 20 characters or starts with `todo`, `fixme` or `temp`. The error message points to an "opting out" section in the layout-sweep docs. `assertCaseOptions` checks every `only` and `allow` reason in a case.
- `applyAllowances`: tags matching findings with `allowed: reason` and returns every finding, so accepted ones still reach the report. A match needs the same check, a selector match and a viewport in the allowance's list (or no list).
- `blockingFindings`: keeps findings that are `blocking` and not allowed.
- `gateMessage`: builds `[layout <label> @ <viewport>] N blocking finding(s):`, followed by one line per finding. The mode is shown only when it is not `normal`.
- `sizesFor`: filters the matrix order by a case's `only.viewports`. With no `only`, it returns all sizes.
- `focusVisibility`: turns sampled-point counts into `visible`, `partly-hidden` or `hidden`.
- `TEXT_SPACING_CSS` / `TEXT_200_CSS`: the CSS injected for the WCAG 1.4.12 text-spacing mode and an approximate 200% font size.
- `TEXT_MODE_AT`: the policy for which size gets which extra text mode. `desktop` gets `text-200` and `phone` gets `text-spacing`.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`. That type is used for matrix sizes and allowance scoping.
- The collector and runner under `tests/support/e2e/` (`layout-checks.ts`, `layout-task.ts`) and the Cypress spec `tests/e2e/specs/layout-checks.cy.ts` are neighbors in the graph. The file's own comments name `layout-checks.ts` as the producer of findings. The other neighbors' usage is not visible here.
- `tests/support/e2e/a11y-sweep.ts` is a graph neighbor. The only visible link is that `gateMessage` is "shaped like the axe gate's".
- `tests/unit/scripts/e2e/layout-findings.spec.ts` unit-tests these pure functions.

## Notes
- Allowances are per element and per check, never a whole check (D2.8).
- Selector matching is an exact match or a prefix followed by `.`, a space or `[`. The `LayoutAllowance.selector` doc mentions only a space or `.`, but `selectorMatches` also accepts `[`.
- `focusVisibility` supports a severity split. Fully hidden fails WCAG 2.4.11 (AA). Partly hidden is reported as advisory under 2.4.12 (AAA).
- Reasons are validated when the spec is collected, so a bad exemption fails early.

---
source: scripts/e2e/layout-findings.ts
generated_at: 2026-12-14T09:35:23.930118+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/layout-findings.ts

## Purpose
Holds the browser-free rules of the layout sweep: what a layout finding is, which findings block a run, how a test case can accept a finding, and how a failure message reads. The DOM-facing collector lives elsewhere. Keeping the judging here makes the rules unit-testable without a DOM.

## Key elements
- **Types**
  - `LayoutCheckId` and `FocusCheckId` name the layout checks and the focus-walk checks.
  - `LayoutMode` is `normal`, `text-spacing` or `text-200`.
  - `LayoutFinding` is plain data: check, mode, severity (`blocking` or `advisory`), selector, text, detail, rect, and an optional `allowed` reason.
  - `LayoutAllowance` accepts one element for one check, optionally limited to certain viewports.
  - `LayoutCaseOptions` has `only` (restrict viewports) and `allow` (allowances).
- `assertReason(reason, where)` throws if a reason is under 20 characters (trimmed) or starts with `todo`, `fixme` or `temp`. The error message points to an opt-out docs anchor, `docs/build/layout-sweep.md#opting-out`, which is referenced in the code but not verified to exist in this repository.
- `assertCaseOptions(name, options)` runs `assertReason` on the `only` reason and on every `allow` reason.
- `applyAllowances(findings, viewport, allow)` sets `allowed` on findings that match an allowance by check, selector and viewport. It keeps them in the list and returns the rest untouched.
- `blockingFindings(findings)` returns findings that are `blocking` and have no `allowed`.
- `gateMessage(label, viewport, blocking)` builds the failure text: `[layout label @ viewport] N blocking finding(s):`, then one line per finding.
- `sizesFor(order, options)` returns the viewports a case runs, filtered by `only` and kept in matrix order.
- `focusVisibility(seen, sampled)` returns `hidden` (no points seen), `partly-hidden` or `visible`.
- `TEXT_SPACING_CSS` and `TEXT_200_CSS` are the CSS injected for the WCAG 1.4.12 text-spacing mode and the approximate 200% font mode.
- `TEXT_MODE_AT` maps `desktop` to `text-200` and `phone` to `text-spacing`.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- Its header names `collectLayoutFindings` in `tests/support/e2e/layout-checks.ts` as the producer of findings, which this file then judges.
- `tests/unit/scripts/e2e/layout-findings.spec.ts` is the unit spec for these rules.
- `tests/e2e/specs/layout-checks.cy.ts`, `tests/support/e2e/layout-task.ts` and `tests/support/e2e/a11y-sweep.ts` are graph neighbors. Nothing in this file shows how they use it. The `gateMessage` comment says it is shaped like the axe gate's message.

## Notes
- Allowances apply to a single element for a single check, never a whole check (D2.8). Allowed findings still reach the report.
- Selector matching is equal, or `pattern` followed by `.`, a space or `[`. The `LayoutAllowance.selector` doc mentions only a space or `.`, but the code also accepts `[`.
- `focusVisibility` is only advisory-leaning for partial hiding. Fully hidden fails under WCAG 2.4.11 (AA), and partly hidden maps to 2.4.12 (AAA).
- Reason validation runs at spec collection time, so a bad reason fails early.

---
source: tests/unit/scripts/e2e/layout-findings.spec.ts
source_sha256: a02f32eedc6f0f546edbea6325aeb6d44cd0f0f4927cbad3feb45cfe8f422277
context_sha256: d9cc7488a9905eda233efa9968276906b2981dd2f2e88e14afd3b12b42f01599
generated_at: 2026-12-14T12:33:48.009078+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/layout-findings.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/layout-findings.ts`, which holds the rules around a layout-sweep finding. The tests cover what blocks a run, how a case accepts a finding, which accept-reasons are refused, how a failure message reads, and which viewport sizes a case runs at.

## Key elements
- **`finding(overrides)`**: local factory that builds a blocking `overflow` `LayoutFinding` on `main div.card`. Tests override individual fields.
- **`assertReason`**: accepts a real argument. It refuses `''`, `'x'`, `'too short'` and a `TODO: ...` placeholder with a "not a reason" error. The error message also references a docs anchor (`#opting-out`).
- **`assertCaseOptions`**: checks the reason of an `only` and of every `allow`. Errors name the case. Missing options pass.
- **`applyAllowances`**: marks matching findings with `allowed` set to the reason. It matches on the same `check` plus the same selector or a descendant of it. A sibling that only shares a prefix (`div.card-wide`) does not match. An allowance never covers a whole check, so a different check on the same element still fails. An optional `viewports` list limits an allowance to those sizes. Accepted findings stay in the list for the report.
- **`blockingFindings`**: keeps findings that are `blocking` and not `allowed`. It drops advisory and accepted ones.
- **`gateMessage`**: builds the failure text. The header is `[layout <case> @ <size>] N blocking finding(s):`. It adds one line per finding, in the form `check (mode) — selector — detail`. The mode appears only when it isn't `normal`.
- **`sizesFor(order, options)`**: returns the whole matrix when there is no `only`. Otherwise it returns the named sizes in matrix order.
- **`focusVisibility(visible, total)`**: returns `hidden` for 0 visible points, `partly-hidden` for some, and `visible` for all.
- **Focus findings**: `focus-indicator` findings are accepted by the same per-element allowances. A hidden `focus-obscured` finding blocks, and an advisory one does not.

## Relationships
- Imports every function under test, plus the `LayoutFinding` type, from `scripts/e2e/layout-findings.ts`. The module doc comment says this spec covers that file.
- `scripts/audit/css-invasive/report.ts` is a graph neighbor, but this spec doesn't reference it.

## Notes
- The tests cover only the pure rule logic. They run no browser.
- Selector matching on descendants is tested against a prefix trap (`div.card` vs `div.card-wide`).

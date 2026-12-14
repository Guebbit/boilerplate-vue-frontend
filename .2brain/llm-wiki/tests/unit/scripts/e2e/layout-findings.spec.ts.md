---
source: tests/unit/scripts/e2e/layout-findings.spec.ts
generated_at: 2026-12-14T09:17:48.004590+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/layout-findings.spec.ts

## Purpose
Vitest unit tests for the pure rules in `scripts/e2e/layout-findings.ts`: which findings block, how a case accepts a finding through allowances, which reasons are refused, how a gate failure message reads, and which viewport sizes a case runs at.

## Key elements
- `finding(overrides)` — local factory for a blocking `overflow` `LayoutFinding` (selector `main div.card`) that tests override per case.
- `assertReason` tests — accepts a real argument. Refuses `''`, `'x'`, `'too short'` and a `TODO: ...` string with a "not a reason" error. The error message also references a `#opting-out` anchor in a `layout-sweep.md` doc path.
- `assertCaseOptions` tests — validates the reason of an `only` and of every `allow`. The error names the case. A case with no options passes.
- `applyAllowances` tests:
  - Marks a finding `allowed` with the reason when the check and element match.
  - Also accepts descendants of the named element.
  - Does not accept a sibling that only shares a prefix (`div.card-wide`).
  - Never accepts a whole check; a different check on the same element still fails.
  - Limits an acceptance to the `viewports` it names.
  - Keeps accepted findings in the returned list.
- `blockingFindings` tests — keeps findings that are blocking and not allowed. Drops advisory and allowed ones.
- `gateMessage` tests — the message has the header `[layout <case> @ <size>] N blocking finding(s):` and one line per finding. A line reads `check (mode) — selector — detail`. The mode is shown only when it is not `normal`.
- `sizesFor` tests — returns the whole matrix when the case has no `only`. Otherwise returns the named sizes in matrix order.
- `focusVisibility` tests — returns `hidden` for 0 of N sampled points, `partly-hidden` for some, and `visible` for all.
- Focus finding tests — `focus-indicator` findings are accepted by the same allowances as layout findings. A `focus-obscured` finding blocks when blocking and not when advisory.

## Relationships
- Imports `applyAllowances`, `assertCaseOptions`, `assertReason`, `blockingFindings`, `focusVisibility`, `gateMessage`, `sizesFor` and the `LayoutFinding` type from `scripts/e2e/layout-findings.ts`, which it tests.
- `scripts/audit/css-invasive/report.ts` is a graph neighbor, but this file does not reference it.

## Notes
- The tests are pure logic and run without a browser.
- Reasons must be real arguments of at least some minimum length. The shortest accepted example here is about 25 characters, and the shortest refused one is `'too short'`.

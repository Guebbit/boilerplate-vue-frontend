---
source: tests/unit/scripts/e2e/layout-findings.spec.ts
source_sha256: a02f32eedc6f0f546edbea6325aeb6d44cd0f0f4927cbad3feb45cfe8f422277
context_sha256: d9cc7488a9905eda233efa9968276906b2981dd2f2e88e14afd3b12b42f01599
generated_at: 2026-12-15T05:38:49.248216+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/layout-findings.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/layout-findings.ts`, which holds the rules around a layout finding. These cover what blocks, how a case accepts a finding, which reasons are refused, how a failure message reads, and which viewport sizes a case runs at.

## Key elements
- `finding(overrides)` — local factory that builds a blocking `overflow` `LayoutFinding` on `main div.card`. Tests override single fields.
- `assertReason` tests — an argument-like reason passes. `''`, `'x'`, `'too short'` and `'TODO: fix this later when there is time'` throw `/not a reason/`. The error message is also expected to match a docs anchor ending in `#opting-out`.
- `assertCaseOptions` tests — validates the reason of an `only` and of every `allow`, and the thrown error names the case. A case with `undefined` options passes.
- `applyAllowances` tests:
  - An allowance matches on the same `check` and the same element, and sets `allowed` to its reason.
  - A descendant selector (`main div.card button.pay`) is accepted.
  - A sibling that only shares a prefix (`main div.card-wide`) is not.
  - A different check on the same element is still not accepted.
  - `viewports` limits an allowance to the sizes it names.
  - Accepted findings stay in the list for the report.
- `blockingFindings` tests — keeps findings that are blocking and not allowed. It drops advisory and allowed ones.
- `gateMessage` tests — the message has a `[layout <case> @ <size>] N blocking finding(s):` header. Each finding gets one line in the form `check (mode) — selector — detail`. The mode is shown only when it is not `normal`.
- `sizesFor` tests — with no narrowing it returns the full matrix. With `only.viewports` it returns the named sizes in matrix order.
- `focusVisibility` tests — `0` of N sampled points gives `hidden`, some gives `partly-hidden`, and all gives `visible`.
- "a focus finding" tests — `focus-indicator` findings are accepted per element by the same allowances as layout findings. A hidden `focus-obscured` finding blocks, and an advisory one does not.

## Relationships
- Imports `applyAllowances`, `assertCaseOptions`, `assertReason`, `blockingFindings`, `focusVisibility`, `gateMessage`, `sizesFor` and the `LayoutFinding` type from `scripts/e2e/layout-findings.ts`. That module is the only code under test.
- `scripts/audit/css-invasive/report.ts` is a graph neighbor. This file doesn't import or exercise it.

## Notes
- The tests are pure and don't use a browser. Findings are built as plain objects.
- The matrix order in the `sizesFor` tests is `desktop`, `tablet`, `phone`. The `gateMessage` and focus tests also use `phone-small`.

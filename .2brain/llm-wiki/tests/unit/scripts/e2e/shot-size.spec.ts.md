---
source: tests/unit/scripts/e2e/shot-size.spec.ts
source_sha256: d615b4612e568523bebbc4b815788a6e1bbd8c0275216d677fa0a65ec54929b4
context_sha256: d7a52a1d642ab22a3cc30867a81cebe51cff2c742013d137f4a6414cfaa23efc
generated_at: 2026-12-14T09:19:23.766539+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shot-size.spec.ts

## Purpose
Vitest unit tests for `shotSizeProblem` from `scripts/e2e/shot-size.ts`. The module's guiding idea, per the header comment, is that a clamped screenshot never becomes a baseline. These tests check that a screenshot whose size differs from the viewport is reported with a useful diagnosis.

## Key elements
- `describe('shotSizeProblem')` contains three cases. Each calls `shotSizeProblem(shotSize, viewportSize)` with `{ width, height }` objects.
  - **Exact match** (390x844 shot, 390x844 viewport): asserted with `toBeUndefined()`, meaning no problem is reported.
  - **Shorter shot** (390x720 shot, 390x844 viewport): returns the exact message `the shot is 390x720 but the viewport is 390x844: the browser window is smaller than the viewport (see scripts/e2e/browser-launch.ts)`.
  - **Exactly double** (780x1688 shot, 390x844 viewport): the message contains `device pixel ratio is 2`.

## Relationships
- Imports `shotSizeProblem` from `scripts/e2e/shot-size.ts`, the only module under test. The first argument is the actual shot size and the second is the viewport size.

## Notes
- The shorter-shot test asserts the full message string, so any rewording in `shot-size.ts` breaks it. The pixel-ratio test only checks a substring.
- The expected message mentions `scripts/e2e/browser-launch.ts`, but that file is not imported or otherwise referenced by the test beyond that string.
- The tests cover only a height shortfall and a 2x scale. Width-only mismatches and other ratios are not tested here.

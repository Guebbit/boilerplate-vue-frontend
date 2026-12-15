---
source: tests/unit/scripts/e2e/shot-size.spec.ts
source_sha256: d615b4612e568523bebbc4b815788a6e1bbd8c0275216d677fa0a65ec54929b4
context_sha256: d7a52a1d642ab22a3cc30867a81cebe51cff2c742013d137f4a6414cfaa23efc
generated_at: 2026-12-14T12:35:31.198722+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shot-size.spec.ts

## Purpose
Vitest unit tests for `shotSizeProblem` from `scripts/e2e/shot-size.ts`. The header comment states the rule being protected: a clamped screenshot never becomes a baseline. The tests check that a screenshot whose size doesn't match the viewport is reported with a diagnostic message.

## Key elements
- `describe('shotSizeProblem')` has three cases. Each calls `shotSizeProblem(shotSize, viewportSize)` with `{ width, height }` objects.
  - **Exact match:** a 390x844 shot in a 390x844 viewport satisfies `toBeUndefined()`, meaning no problem is reported.
  - **Shorter shot:** a 390x720 shot in a 390x844 viewport returns the exact string `the shot is 390x720 but the viewport is 390x844: the browser window is smaller than the viewport (see scripts/e2e/browser-launch.ts)`.
  - **Double-size shot:** a 780x1688 shot in a 390x844 viewport returns a message containing `device pixel ratio is 2`.

## Relationships
- It imports `shotSizeProblem` from `scripts/e2e/shot-size.ts`, the only module under test.

## Notes
- The first argument is the actual shot size and the second is the expected viewport size.
- The shorter-shot case asserts the full message with `toBe`. Any wording change in the source breaks it. That message mentions `scripts/e2e/browser-launch.ts` only as text, and the test doesn't import that file.
- The pixel-ratio case uses `toContain`, so only the `device pixel ratio is 2` fragment is pinned.

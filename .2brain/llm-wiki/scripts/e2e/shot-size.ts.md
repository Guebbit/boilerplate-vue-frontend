---
source: scripts/e2e/shot-size.ts
source_sha256: c9dd30d220e2bf0f8c23b259b0249e55bea274f3027212e6a4ee48619a310e15
context_sha256: 3d14e678e3400e9ac9ab5fab4acff79ea7c2d05ee7344a2de1dd95aed5615982
generated_at: 2026-12-14T07:49:51.206882+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shot-size.ts

## Purpose
Guard that stops a clamped or wrongly scaled screenshot from being recorded as a visual baseline. It compares a screenshot's pixel size to the page's own viewport size and reports a human-readable reason when they differ.

## Key elements
- `ShotSize` — interface `{ width: number; height: number }`, a pixel size.
- `shotSizeProblem(actual, expected)` — returns `undefined` when the sizes match exactly. Otherwise it returns an error message string.
  - `actual` is the PNG's size.
  - `expected` is the page's `innerWidth` × `innerHeight`.
  - If the shot is exactly 2× in both dimensions, the message blames a device pixel ratio of 2 and says baselines must be recorded at 1.
  - For any other mismatch, the message says the browser window is smaller than the viewport and points to `scripts/e2e/browser-launch.ts`.

## Relationships
- Neighbors `tests/support/e2e/design-capture.ts` and `tests/support/e2e/visual-task.ts` are in the dependency graph alongside this file. Their exact call sites are not visible from this file.
- `tests/unit/scripts/e2e/shot-size.spec.ts` is the unit test for this module.

## Notes
- The check is meant to run before any baseline logic, including update mode, so a bad shot can never be recorded.
- Only the exact 2× case is identified as a pixel-ratio problem. Any other mismatch, including larger-than-viewport shots, gets the "window smaller than viewport" message, which mentions `scripts/e2e/browser-launch.ts` (not a graph neighbor; it appears only as text in the message).
- The function is pure: it takes two sizes and returns a string or `undefined`, with no I/O.

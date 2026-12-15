---
source: scripts/e2e/shot-size.ts
source_sha256: c9dd30d220e2bf0f8c23b259b0249e55bea274f3027212e6a4ee48619a310e15
context_sha256: 3d14e678e3400e9ac9ab5fab4acff79ea7c2d05ee7344a2de1dd95aed5615982
generated_at: 2026-12-14T09:37:38.549130+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shot-size.ts

## Purpose
Guards against recording a screenshot that doesn't match its viewport as an e2e baseline. It compares the PNG's dimensions with the page's own `innerWidth` × `innerHeight` and returns a human-readable reason when they differ. The check runs before any baseline logic, including update mode, so a bad shot can never be recorded.

## Key elements
- `ShotSize` — interface `{ width: number; height: number }` describing a pixel size.
- `shotSizeProblem(actual, expected)` — returns `undefined` when the sizes match exactly. Otherwise it returns an explanatory message:
  - If the shot is exactly double the viewport in both dimensions, the message blames a device pixel ratio of 2 and says baselines must be recorded at 1.
  - For any other mismatch, the message says the browser window is smaller than the viewport and points to `scripts/e2e/browser-launch.ts`.

## Relationships
- Consumed by `tests/support/e2e/design-capture.ts` and `tests/support/e2e/visual-task.ts`, the e2e capture and visual-task support code that sits alongside the baseline logic this guard must precede. The file itself doesn't show how they call it.
- Covered by `tests/unit/scripts/e2e/shot-size.spec.ts`.

## Notes
- `actual` is the PNG size. `expected` must be the page's own `innerWidth`/`innerHeight`, not a configured value.
- Only an exact 2× match in both dimensions is classified as a DPR problem. A shot that is larger by any other amount gets the "window is smaller" message, which is misleading in that case.
- The "window is smaller" message mentions `scripts/e2e/browser-launch.ts` as text only; it is not imported.
- The function is pure and does no I/O.

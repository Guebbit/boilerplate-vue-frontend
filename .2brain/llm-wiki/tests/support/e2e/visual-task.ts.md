---
source: tests/support/e2e/visual-task.ts
source_sha256: 2fd5de5ff8638c91bbcb41737cb004995d0b32e63dfb0b9bb355bfb856ec5cf2
context_sha256: 73f886333bbfa18d552ab63deef8d85bd5978797a5d3b4db2a01cad4bc66308b
generated_at: 2026-12-14T12:01:54.194488+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/visual-task.ts

## Purpose
Implements the image comparison that runs in Cypress' Node process, because the browser can't read the committed baseline files. It is hand-rolled on `pixelmatch` and `pngjs` instead of using a visual-regression plugin. This keeps the tolerance and missing-baseline policy visible and editable in the code.

## Key elements
- `compareSnapshot(options): CompareResult`: compares one screenshot against its baseline. Checks run in this order:
  1. The PNG size must match the page's viewport (`expected`). This fails first, even in update mode.
  2. In update mode it writes the baseline and passes.
  3. A missing baseline **fails**. It writes nothing to `__snapshots__` and saves the shot as `<diffDirectory>/<name>.new.png`.
  4. A different baseline size fails immediately.
  5. Same-size images are diffed with `pixelmatch`. A failure writes `<name>.diff.png` to `diffDirectory`.
- `CompareOptions`: `name`, `actualPath` (absolute path of the new screenshot), `specRelative` (repo-relative path of the spec), `expected` (`ShotSize`), `diffDirectory` and `update`.
- `CompareResult`: `{ passed, message }`. The message is meant for the test's failure output.
- `PIXEL_THRESHOLD` (0.15): per-pixel colour tolerance. It absorbs antialiasing and sub-pixel font differences.
- `MAX_DIFFERING_RATIO` (0.002): the fraction of pixels allowed to differ before the test fails. It separates glyph-level noise from layout shifts.

## Relationships
- `cypress.config.ts`: registers `compareSnapshot` as a Cypress task, so it runs in the Node process.
- `scripts/e2e/shot-size.ts`: supplies `shotSizeProblem` and the `ShotSize` type. `compareSnapshot` uses them to reject screenshots that don't match the viewport size. Examples are a clamped window or a double-density display.

## Notes
- Baselines live in a `__snapshots__` folder beside the spec (`path.dirname(specRelative)`). Deleting the spec's owner removes its baselines.
- Paths are resolved from `process.cwd()`, which is assumed to be the repo root (it is for anything started with `npm run`).
- A missing baseline fails on purpose. If the comparison recorded its own baseline, it would pass vacuously on CI, where the file is discarded.
- The failure messages point to `npm run test:e2e:visual:update` or the "update-baselines" workflow. Baselines are meant to be recorded in the pinned image, then reviewed.
- The thresholds are deliberately loose. Noisy visual tests get re-approved without review.

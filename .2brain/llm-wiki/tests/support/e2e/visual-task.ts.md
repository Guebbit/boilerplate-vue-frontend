---
source: tests/support/e2e/visual-task.ts
source_sha256: 2fd5de5ff8638c91bbcb41737cb004995d0b32e63dfb0b9bb355bfb856ec5cf2
context_sha256: 73f886333bbfa18d552ab63deef8d85bd5978797a5d3b4db2a01cad4bc66308b
generated_at: 2026-12-14T08:50:21.648810+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/visual-task.ts

## Purpose
Implements the image comparison behind `cy.compareSnapshot()`. It runs in Cypress' Node process, registered as a task in `cypress.config.ts`, because the browser cannot read the committed baseline files. It is a hand-rolled wrapper around `pixelmatch` and `pngjs`, so the tolerance and the missing-baseline behaviour are visible and editable instead of hidden behind plugin options.

## Key elements
- `compareSnapshot(options): CompareResult`: compares one screenshot against its baseline and returns `{ passed, message }`. It does not throw.
- `CompareOptions`: the inputs to a comparison.
  - `name`: used for the baseline and diff filenames.
  - `actualPath`: absolute path of the screenshot Cypress just wrote.
  - `specRelative`: repo-relative path of the spec that took the shot.
  - `expected`: a `ShotSize`, the page's `innerWidth` × `innerHeight` at the time of the shot.
  - `diffDirectory`: where diff images are written on failure.
  - `update`: overwrite the baseline instead of comparing.
- `CompareResult`: the `{ passed, message }` object reported back to the spec.
- `PIXEL_THRESHOLD` (0.15): per-pixel colour tolerance passed to `pixelmatch`. It absorbs antialiasing and sub-pixel font differences.
- `MAX_DIFFERING_RATIO` (0.002): the fraction of pixels that may differ before the test fails. It separates minor rendering noise from layout shifts.

## Relationships
- `cypress.config.ts` registers `compareSnapshot` as a Cypress task, which is how the spec side reaches this code.
- `scripts/e2e/shot-size.ts` supplies `shotSizeProblem` and the `ShotSize` type. `compareSnapshot` uses them to reject a screenshot that is not exactly the viewport size.

## Notes
- Baselines live in a `__snapshots__` folder beside the spec, at `<cwd>/<dirname(specRelative)>/__snapshots__/<name>.png`. This assumes `process.cwd()` is the repo root.
- Checks run in this order:
  1. A wrong shot size fails first, even in update mode, so a clamped or double-density screenshot never becomes a baseline.
  2. Update mode writes the baseline and passes.
  3. A missing baseline fails. The shot is written to `<diffDirectory>/<name>.new.png` and nothing is written to `__snapshots__`. This is deliberate: self-recording baselines would pass vacuously on CI.
  4. A dimension mismatch against the baseline fails immediately, since a size change counts as a layout regression.
  5. A same-size pair is diffed. It fails when the differing ratio exceeds `MAX_DIFFERING_RATIO`, and the diff image is written to `<diffDirectory>/<name>.diff.png`.
- The failure messages point to `npm run test:e2e:visual:update` or the update-baselines workflow for re-recording baselines.
- The thresholds are deliberately loose. Flaky visual tests get their baselines approved without review, which is worse than having no visual tests.

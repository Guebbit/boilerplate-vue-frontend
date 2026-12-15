---
source: tests/unit/scripts/audit/capture-task.spec.ts
source_sha256: 657584ac5cca8cf66090f745fad9fff050a16438b5b64255e943ffcc0e752387
context_sha256: 2b5828374d66f5d6ea8bb339f220eb4085af3abc9350f81ac747b391090c76a8
generated_at: 2026-12-14T12:29:10.445880+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-task.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/design-manual/scripts/capture-task.ts`, the Node half of `cy.captureDesign()`. They check that screenshot stitching, row recording, and token estimation behave correctly. Each test runs against a scratch directory instead of the real repo root.

## Key elements
- **`root` / `beforeEach` / `afterEach`**: create a temp directory with `mkdtempSync` before each test and remove it afterwards. The directory is passed to the tasks as the repo root.
- **`writePng(name)`**: writes a flat white 390×844 PNG into the scratch root and returns its path. The tests use these as screenshot segments.
- **`rowOf(id)`**: builds a minimal `DesignShot` row (cart module, phone viewport, light theme, `en` locale, `first-paint` state). Tiles, fixed, inputs and headings are empty.
- **`stitchDesignCapture` test**:
  - A page that fits in one 844px segment produces one tile. The tile is 390×844 with `offsetY` 0 and the path `reports/audit/design-manual/capture/<shotId>/tile-1.png`. The written PNG is 844px high.
  - A 2532px page built from three segments produces more than one tile. No tile is taller than 1560px.
- **`recordDesignShot` test**: records rows for `one` and `two`, then re-records `one` with a new `caseName`. The returned file is JSONL (one JSON row per line). The retried row replaces the earlier one by `id`, and the order ends up `['two', 'one']`.
- **`estimatedTokensOf` test**: `estimatedTokensOf(390, 1560)` returns 812, following width × height / 750 rounded up.

## Relationships
- Imports `stitchDesignCapture`, `recordDesignShot` and `estimatedTokensOf` from `scripts/audit/design-manual/scripts/capture-task.ts`, which is the code under test.
- Imports the `DesignShot` type from `scripts/audit/design-manual/scripts/manifest.ts`. It is type-only and gives `rowOf` its shape.

## Notes
- The expected tile path is repo-relative (it starts with `reports/audit/...`). The test resolves it against `root` to read the file back.
- The tests use `pngjs` to create and read PNGs.
- Re-recording an existing `id` moves that row to the end of the file. It does not update it in place.

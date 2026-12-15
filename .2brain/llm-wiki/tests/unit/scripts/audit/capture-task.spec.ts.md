---
source: tests/unit/scripts/audit/capture-task.spec.ts
source_sha256: 657584ac5cca8cf66090f745fad9fff050a16438b5b64255e943ffcc0e752387
context_sha256: 2b5828374d66f5d6ea8bb339f220eb4085af3abc9350f81ac747b391090c76a8
generated_at: 2026-12-15T05:38:07.016023+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-task.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/design-manual/scripts/capture-task.ts`, the Node half of `cy.captureDesign()`. They check that screenshot segments are stitched into tiles, that design-shot rows are recorded to a file, and that the token estimate is computed correctly. Everything runs against a scratch directory.

## Key elements
- **`root`, `beforeEach`, `afterEach`**: create a temp directory with `mkdtempSync` before each test and delete it afterwards. It acts as the repo root passed to the tasks.
- **`writePng(name)`**: writes a flat white 390×844 PNG into the scratch root and returns its path. Tests use it as a screenshot segment.
- **`rowOf(id)`**: builds a minimal `DesignShot` row (cart module, phone viewport, light theme, `en` locale, `first-paint` state, empty tiles/fixed/inputs/headings).
- **`stitchDesignCapture` tests**:
  - A single 844px segment gives one 390×844 tile at `offsetY: 0`. The tile path is expected to be `capture/<shotId>/tile-1.png` under `reports/audit/design-manual/` (relative to the root), and the file on disk is 844px tall.
  - Three segments for a 2532px page give more than one tile, and no tile is taller than 1560px.
- **`recordDesignShot` test**: records `one`, then `two`, then `one` again with a changed `caseName`. It reads back the JSONL file and expects the ids in the order `['two', 'one']`. The retried row replaces the earlier one by id and moves to the end, and its `caseName` is `'Again'`.
- **`estimatedTokensOf` test**: `estimatedTokensOf(390, 1560)` returns `812`. That matches width × height / 750, rounded up.

## Relationships
- Imports `stitchDesignCapture`, `recordDesignShot` and `estimatedTokensOf` from `scripts/audit/design-manual/scripts/capture-task.ts`, which is the code under test.
- Imports the `DesignShot` type from `scripts/audit/design-manual/scripts/manifest.ts`. `rowOf` builds rows of that shape, and the recorded rows are parsed back as that type.

## Notes
- The tests use the real filesystem and real PNG encoding and decoding through `pngjs`. Nothing is mocked.
- The tile path is relative to the repo root, so tests resolve it with `path.join(root, tile.path)`.
- The 1560px tile height limit and the 750 divisor are the values the tests pin down. If either changes in `capture-task.ts`, the tests need updating.

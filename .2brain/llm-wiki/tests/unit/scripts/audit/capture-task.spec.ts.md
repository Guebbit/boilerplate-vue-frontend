---
source: tests/unit/scripts/audit/capture-task.spec.ts
generated_at: 2026-12-14T09:13:44.142376+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-task.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/design-manual/scripts/capture-task.ts`, the Node half of `cy.captureDesign()`. They cover stitching screenshot segments into tiles, recording design-shot rows to a JSONL file, and the token-estimate formula. All file output goes to a throwaway temp directory.

## Key elements
- **`root` / `beforeEach` / `afterEach`**: create a temp directory with `mkdtempSync` as the scratch repo root before each test and remove it afterwards.
- **`writePng(name)`**: writes a flat white 390×844 PNG into the scratch root and returns its path. Used as a screenshot segment.
- **`rowOf(id)`**: builds a minimal `DesignShot` (cart module, phone viewport, light theme, `en` locale, empty tiles, fixed, inputs and headings) with the given id.
- **`stitchDesignCapture` test**:
  - A single 844px segment yields one tile (390×844, `offsetY` 0) whose returned path is `reports/audit/design-manual/capture/a--phone--light/tile-1.png`, relative to the scratch root. The test reads the file back and checks its height is 844.
  - Three segments for a 2532px page yield more than one tile, none taller than 1560px.
- **`recordDesignShot` test**: records `one`, `two`, then a retried `one` with a different `caseName`. The returned file contains JSONL rows in the order `['two', 'one']`, so a retry replaces the earlier row by id and moves to the end. The last row has `caseName` `'Again'`.
- **`estimatedTokensOf` test**: `estimatedTokensOf(390, 1560)` is 812, following width × height / 750 rounded up.

## Relationships
- Imports `stitchDesignCapture`, `recordDesignShot` and `estimatedTokensOf` from `scripts/audit/design-manual/scripts/capture-task.ts`, the module under test.
- Imports the `DesignShot` type from `scripts/audit/design-manual/scripts/manifest.ts`. It is used only to type the fixture rows built by `rowOf` and to parse the JSONL rows read back.

## Notes
- Tile paths are returned relative to the root passed in, so the tests resolve them against `root`. The tile path above is created inside the temp directory and is not a file in the repository.
- The 1560px tile-height ceiling is asserted here as a literal. It is not imported from the source.

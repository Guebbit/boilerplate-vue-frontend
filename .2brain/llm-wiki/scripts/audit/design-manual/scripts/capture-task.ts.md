---
source: scripts/audit/design-manual/scripts/capture-task.ts
source_sha256: 4cd5e2505b90346dce9eb3b25bb2a62a65ec2431a33fbcb6df13f217ad1226a5
context_sha256: a5e35263ed6d206cb8608db9fa4fe3c476d7dc178efe14d5a5c37fc8bb3e8a2b
generated_at: 2026-12-14T07:39:11.893430+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-task.ts

## Purpose
The Node half of `cy.captureDesign()`. The browser can neither read the screenshots Cypress wrote nor write image tiles, so this file provides two Cypress task implementations: one stitches viewport shots into a full-page image and cuts it into model-sized tiles, the other records manifest rows to disk.

## Key elements
- `StitchSegmentRequest` / `StitchRequest`: input shapes for stitching. Each segment is a PNG path plus the `scrollY` it was taken at. The request also carries `shotId`, `bandTop`, `bandBottom` (fixed chrome rows) and `pageHeight`.
- `estimatedTokensOf(width, height)`: returns `ceil(width * height / 750)`, the image-token estimate for a tile.
- `stitchDesignCapture(request, root = process.cwd())`:
  - Reads each segment PNG with `pngjs`.
  - Stitches them with `stitchSegments`.
  - Cuts the result with `cutTiles` at `tileHeightFor(page.width)`.
  - Writes `tile-<n>.png` (1-based) into `CAPTURE_DIR/<shotId>/`.
  - Returns `DesignTile[]` with repo-relative `path`, `width`, `height`, `offsetY` and `estimatedTokens`.
- `RecordShotRequest`: `{ spec, shot }`, where `spec` is the spec slug and `shot` is a `DesignShot`.
- `recordDesignShot(request, root = process.cwd())`: appends the shot as a JSON line to `CAPTURE_DIR/parts/<spec>.jsonl`. It drops any existing row with the same `id` first. It returns the file path, since a task must return something serialisable.

## Relationships
- `cypress.config.ts` registers both functions as Cypress tasks.
- `tests/support/e2e/design-capture.ts` calls those tasks from the browser side.
- `manifest.ts` supplies `CAPTURE_DIR` and the `DesignShot` and `DesignTile` types.
- `stitch.ts` supplies `stitchSegments`, `cutTiles` and `tileHeightFor`, which do the image work.
- `tests/unit/scripts/audit/capture-task.spec.ts` is the unit test for this file. Both functions take a `root` parameter, so tests can point them at another directory.

## Notes
- Tiles are written under `reports/audit/design-manual/capture/<shot-id>/`, and rows under `parts/<spec>.jsonl` in that same capture directory.
- There is one part file per spec, so there is one writer per file and no write races.
- Replacing a row by `id` makes retried tests idempotent. A retry reshoots the same screen and does not create a duplicate row.
- The part file is rewritten in full on each call. It is read, filtered and written back with a trailing newline.

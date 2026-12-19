---
source: scripts/audit/design-manual/scripts/capture-task.ts
source_sha256: 4cd5e2505b90346dce9eb3b25bb2a62a65ec2431a33fbcb6df13f217ad1226a5
context_sha256: c5901497ebbfb20501ae179d0ad5e6a6564ea21fbe3d620f09194d542602ba34
generated_at: 2026-12-19T04:21:21.895858+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-task.ts

## Purpose
The Node half of `cy.captureDesign()`. The browser can't read the screenshots Cypress wrote or write tiles, so this file provides the two operations that run in Node: stitching viewport shots into model-sized tiles, and recording manifest rows. Both are meant to be called as `cy.task`s.

## Key elements
- `StitchSegmentRequest` / `StitchRequest`: input types. A segment is a Cypress PNG path plus the `scrollY` it was taken at. A request adds `shotId`, `bandTop`, `bandBottom` (fixed chrome rows at the top and bottom of every shot) and `pageHeight`.
- `estimatedTokensOf(width, height)`: returns `ceil(width × height / 750)`, the image-token estimate for a tile.
- `stitchDesignCapture(request, root = process.cwd())`: reads each segment PNG with `pngjs`, stitches them into one page, then cuts it into tiles. The tiles are written as `tile-<n>.png` under `CAPTURE_DIR/<shotId>/`, and the folder is created if needed. It returns `DesignTile[]` with repo-relative `path`, `width`, `height`, `offsetY` and `estimatedTokens`.
- `RecordShotRequest`: a spec slug plus a `DesignShot` row.
- `recordDesignShot(request, root = process.cwd())`: appends the shot as a JSON line to `CAPTURE_DIR/parts/<spec>.jsonl`. It first drops any existing row with the same `id`. It returns the part file path, because a task must return something serialisable.

## Relationships
- `cypress.config.ts` registers these functions as Cypress tasks.
- `tests/support/e2e/design-capture.ts` calls the tasks from the browser side.
- `manifest.ts` supplies `CAPTURE_DIR` and the `DesignShot` and `DesignTile` types.
- `stitch.ts` supplies `stitchSegments`, `cutTiles` and `tileHeightFor`, which do the pixel work.
- `tests/unit/scripts/audit/capture-task.spec.ts` is the unit test for this file.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also a graph neighbor. Nothing in this file shows how the two relate.

## Notes
- Tile paths are returned relative to `root`, but the files are written under `root`.
- The record task rewrites the whole part file on each call. It replaces a row with the same `id`, which handles a retried test shooting the same screen again.
- There is one part file per spec, so there is one writer per file and no write races.
- Tile height comes from `tileHeightFor(page.width)`, so tile size depends on the stitched page width.

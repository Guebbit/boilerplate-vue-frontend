---
source: scripts/audit/design-manual/scripts/capture-task.ts
source_sha256: 4cd5e2505b90346dce9eb3b25bb2a62a65ec2431a33fbcb6df13f217ad1226a5
context_sha256: a5e35263ed6d206cb8608db9fa4fe3c476d7dc178efe14d5a5c37fc8bb3e8a2b
generated_at: 2026-12-14T09:27:02.869991+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-task.ts

## Purpose
The Node half of the design-capture flow. The browser can't read the screenshots Cypress wrote or write tiles to disk, so this file provides two functions that run on the Node side. One stitches viewport shots into a full-page image and cuts it into model-sized tiles. The other records the shot's manifest row.

## Key elements
- `StitchSegmentRequest` / `StitchRequest`: the input shape for stitching. Each segment has a PNG `path` and its `scrollY`. The request also carries `shotId`, `bandTop`, `bandBottom` (rows of fixed chrome at the top and bottom of every shot) and `pageHeight`.
- `estimatedTokensOf(width, height)`: returns `ceil(width * height / 750)`, which is Anthropic's image-token estimate.
- `stitchDesignCapture(request, root = process.cwd())`:
  - Reads each segment PNG with `pngjs`.
  - Calls `stitchSegments`, then `cutTiles(page, tileHeightFor(page.width))`.
  - Writes tiles as `tile-<n>.png` (1-based) under `CAPTURE_DIR/<shotId>/`.
  - Returns `DesignTile[]` with repo-relative `path`, `width`, `height`, `offsetY` and `estimatedTokens`.
- `RecordShotRequest`: holds the spec slug and a `DesignShot` row.
- `recordDesignShot(request, root = process.cwd())`:
  - Appends the shot as one JSON line to `CAPTURE_DIR/parts/<spec>.jsonl`.
  - Drops any earlier row with the same `id` first, so a retried test replaces its row.
  - Returns the part file path, since a task must return something serialisable.

## Relationships
- `cypress.config.ts` registers both functions as Cypress tasks.
- `tests/support/e2e/design-capture.ts` calls them from the browser side.
- `./stitch` supplies `stitchSegments`, `cutTiles` and `tileHeightFor`, which do the image work.
- `./manifest` supplies `CAPTURE_DIR` and the `DesignShot` and `DesignTile` types.
- `tests/unit/scripts/audit/capture-task.spec.ts` is the unit test for this file.

## Notes
- The `root` parameter defaults to `process.cwd()`. Returned tile paths are relative to it, while the part file path is returned as an absolute path built from `root`.
- Each spec has a single writer for its part file, which is why the read-filter-rewrite in `recordDesignShot` has no race handling.
- The record step reads the whole part file and rewrites it on every call.

---
source: scripts/audit/design-manual/scripts/capture-task.ts
source_sha256: 4cd5e2505b90346dce9eb3b25bb2a62a65ec2431a33fbcb6df13f217ad1226a5
context_sha256: c5901497ebbfb20501ae179d0ad5e6a6564ea21fbe3d620f09194d542602ba34
generated_at: 2026-12-19T05:59:16.231791+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-task.ts

## Purpose
The Node half of `cy.captureDesign()`. The browser can't read the screenshots Cypress wrote or write tiles, so this file provides the two Cypress task implementations: one stitches viewport shots into model-sized tiles, the other records a manifest row per shot.

## Key elements
- `StitchSegmentRequest`: one Cypress screenshot, with its absolute `path` and the `scrollY` the browser reported.
- `StitchRequest`: the input to the stitch task. It holds `shotId`, the top-to-bottom `segments`, `bandTop`/`bandBottom` (rows of fixed chrome per shot) and `pageHeight`.
- `estimatedTokensOf(width, height)`: returns `ceil(width × height / 750)`, the estimated image-token cost of a tile.
- `stitchDesignCapture(request, root = process.cwd())`:
  - Reads each segment PNG with `pngjs`.
  - Stitches them with `stitchSegments`.
  - Cuts the result with `cutTiles(page, tileHeightFor(page.width))`.
  - Writes numbered tile PNGs (`tile-<n>.png`, starting at 1) into `CAPTURE_DIR/<shotId>/`.
  - Returns `DesignTile[]` with repo-relative `path`, `width`, `height`, `offsetY` and `estimatedTokens`.
- `RecordShotRequest`: holds the spec slug and the `DesignShot` row.
- `recordDesignShot(request, root = process.cwd())`:
  - Appends the shot as one JSON line to `CAPTURE_DIR/parts/<spec>.jsonl`.
  - Drops any earlier row with the same `id`.
  - Returns the file path, since a task must return something serialisable.

## Relationships
- `cypress.config.ts` registers these functions as Cypress tasks.
- `tests/support/e2e/design-capture.ts` calls them from the browser side.
- `manifest.ts` supplies `CAPTURE_DIR` and the `DesignShot` and `DesignTile` types.
- `stitch.ts` supplies `stitchSegments`, `cutTiles` and `tileHeightFor`, which do the image work.
- `tests/unit/scripts/audit/capture-task.spec.ts` is the unit spec for this file.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked to it in the graph. The file content doesn't show how.

## Notes
- Each spec writes only its own part file ("one writer per spec"), so there are no write races.
- Replacing by `id` makes retried tests idempotent. The part file is rewritten in full on each call, and blank lines are dropped.
- `root` is injectable, which lets tests run against a temp directory. Returned tile paths are relative to it.

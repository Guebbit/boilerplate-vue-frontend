---
source: scripts/audit/design-manual/scripts/stitch.ts
source_sha256: 33089ba4cfa75b914ec81dd89b8fdf4dce80dba9c067dd27795cc92979d1301c
context_sha256: 4fece9b077280861744bf56141aed8972f56593baba7e6f993aa172d0acd765c
generated_at: 2026-12-14T09:28:20.046999+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/stitch.ts

## Purpose
The pure half of the design capture pipeline. A long page can't be shot in one frame, and a vision model shrinks images that are too large. This module therefore computes how the page is stitched from viewport shots and then cut into model-friendly tiles. It uses no Cypress, browser, or disk access. It only operates on `pngjs` `PNG` buffers.

Pipeline: `stepsFor` (offsets) → browser shoots each → `stitchSegments` → `cutTiles`.

## Key elements
- `MAX_TILE_EDGE` (1560): the longest tile edge in px. It is deliberately kept at the lower vision-model limit so every model reads a tile at full size.
- `MAX_TILE_PIXELS` (1,150,000): the pixel-area cap on a tile, the second limit of the same rule.
- `TILE_OVERLAP` (40): rows shared by neighbouring tiles, so an element on a cut is whole in at least one tile.
- `Segment`: one viewport `png` plus the `scrollY` the browser actually reported.
- `StitchInput`: `segments`, `bandTop` and `bandBottom` (fixed-chrome rows), and `pageHeight` (the canvas height).
- `Tile`: a sliced `png` plus its `offsetY` on the stitched page.
- `tileHeightFor(width)`: `min(MAX_TILE_EDGE, floor(MAX_TILE_PIXELS / width))`. Examples from the docs: 390 → 1560, 1024 → 1123, 1280 → 898.
- `stitchSegments(input)`: builds a canvas of the first segment's width and `pageHeight`, then copies each shot in at its `scrollY`. The top band is cut from every shot except the first, and the bottom band from every shot except the last. Throws `RangeError` if there are no segments.
- `cutTiles(page, maxHeight, overlap = TILE_OVERLAP)`: slices the page top to bottom into tiles of at most `maxHeight` rows. Neighbours share exactly `overlap` rows, and a short page yields one tile. Throws `RangeError` if `maxHeight <= overlap`.
- `copyRows` (internal): a `PNG.bitblt` wrapper that drops rows falling outside the canvas.

## Relationships
- `capture-task.ts`: the Cypress Node tasks call these functions with PNG buffers, per the module doc.
- `tests/unit/scripts/audit/design-stitch.spec.ts`: the unit test for these pure functions.
- `stepsFor` is named in the pipeline comment, but it is not defined in this file.

## Notes
- The last segment may overlap the one before it, because the browser clamps the final scroll. Using the reported `scrollY` rather than the requested one places it correctly.
- Rows beyond the canvas height are silently dropped when copying.
- The tile limits were last checked on 2026-10-18. Newer models accept 2576 px, but the lower limit stays on purpose. Tokens follow area, so bigger tiles would only save Read calls.

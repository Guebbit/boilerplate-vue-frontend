---
source: scripts/audit/design-manual/scripts/stitch.ts
source_sha256: 33089ba4cfa75b914ec81dd89b8fdf4dce80dba9c067dd27795cc92979d1301c
context_sha256: 4fece9b077280861744bf56141aed8972f56593baba7e6f993aa172d0acd765c
generated_at: 2026-12-14T07:40:20.781570+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/stitch.ts

## Purpose

The pure half of the design capture. A long page can't be shot in one frame, and a vision model shrinks a tile that is too big. This module computes tile limits, stitches viewport shots into one tall page image, and cuts that image into overlapping tiles. It uses no Cypress, no browser and no disk. It works only on `pngjs` `PNG` buffers.

The documented pipeline is `stepsFor` (scroll offsets) → browser shoots each → `stitchSegments` → `cutTiles`. `stepsFor` is named in the header comment but is not defined in this file.

## Key elements

- `MAX_TILE_EDGE` (1560): the longest tile edge in px. It is kept at the lower, pre-Opus-4.7 vision limit on purpose, so every model reads a tile at full size.
- `MAX_TILE_PIXELS` (1,150,000): the cap on pixels per tile. It is the second limit of the same rule.
- `TILE_OVERLAP` (40): the rows shared by neighbouring tiles, so an element on a cut is whole in at least one tile.
- `Segment`: one viewport shot, with its `png` and the `scrollY` the browser actually reported.
- `StitchInput`: the input to `stitchSegments`. It holds `segments`, `bandTop`, `bandBottom` (rows of fixed chrome) and `pageHeight`.
- `Tile`: a slice `png` plus its `offsetY` on the stitched page.
- `tileHeightFor(width)`: returns `min(MAX_TILE_EDGE, floor(MAX_TILE_PIXELS / width))`. Examples from the doc comment: 390 → 1560, 1024 → 1123, 1280 → 898.
- `stitchSegments(input)`: builds a canvas as wide as the first shot and `pageHeight` tall. It copies each shot at its `scrollY`. It cuts the top band from every shot but the first and the bottom band from every shot but the last, so fixed chrome appears once. It throws `RangeError` on an empty segment list.
- `cutTiles(page, maxHeight, overlap = TILE_OVERLAP)`: slices the page top to bottom into tiles of at most `maxHeight` rows. Neighbours share exactly `overlap` rows. A page no taller than `maxHeight` gives one tile. It throws `RangeError` if `maxHeight <= overlap`.
- `copyRows` (internal): wraps `PNG.bitblt` and drops rows that fall outside the canvas.

## Relationships

- `scripts/audit/design-manual/scripts/capture-task.ts`: the header says Cypress' Node tasks call these functions with PNG buffers. This is the intended consumer.
- `tests/unit/scripts/audit/design-stitch.spec.ts`: the unit test for this module. It can be run without a browser because the module is pure.

## Notes

- `stitchSegments` places each shot at the browser-reported `scrollY`, not the requested one. The last shot may overlap the one before it because the browser clamps scroll. Rows past the canvas bottom are dropped.
- Canvas width comes from the first segment only. All segments are assumed to have the same width.
- Tile height is bounded by both an edge cap and a pixel cap, so wider viewports get shorter tiles.
- The limit constants were last checked on 2026-10-18 against Anthropic's vision docs.

---
source: tests/unit/scripts/audit/design-stitch.spec.ts
source_sha256: 426717107b7e6d1ddf08456344612f6c910e566525607f476a818f7da022a0fd
context_sha256: 3ae4873502726ff0d6622cf337028c782e4b0157aa2f533c13e096f39560e61f
generated_at: 2026-12-14T12:29:56.358423+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/design-stitch.spec.ts

## Purpose
Vitest unit tests for the design-audit screenshot pipeline: turning a long page into a single stitched image and then cutting it into overlapping tiles. It covers scroll-step planning, segment stitching, tile cutting and sizing, and detection of fixed top and bottom bands. The tests build small synthetic PNGs whose pixel values encode their page row, so row placement can be checked directly.

## Key elements
- **Test helpers**
  - `flat(width, height, rgb)` builds a single-colour PNG.
  - `redAt` and `blueAt` read the red or blue channel at the start of a row.
  - `shot(scrollY, viewportHeight, bandTop, bandBottom)` fakes a browser viewport capture. It has a red top band (blue channel 1) and a blue bottom band (blue channel 2). Content rows carry `floor((scrollY + row) / 4)` in the red channel.
  - `counting(height)` builds a PNG whose red channel is `row % 251`.
- **`stepsFor` tests**
  - The last step lands exactly at the maximum scroll, `pageHeight - viewport`.
  - Steps advance by the viewport minus both bands (for example `[0, 700, 1400]`).
  - A page that fits gets the single step `[0]`.
  - Bands that fill the viewport throw `RangeError`.
  - Every page row is covered by some step.
- **`stitchSegments` tests**
  - The canvas height equals the page height.
  - The top band appears once, at the top, and the bottom band once, at the bottom.
  - Each content row sits at its true page position.
  - A single segment is returned unchanged.
  - An empty segment list throws `RangeError`.
- **`cutTiles` tests**
  - No tile is taller than the limit.
  - Neighbouring tiles share exactly the overlap.
  - Each tile starts at the page row named by its `offsetY`.
  - The last tile ends at the page bottom.
  - A page that fits becomes one tile.
  - A limit that is not larger than the overlap throws `RangeError`.
- **`tileHeightFor` tests**
  - A 390-wide phone gets `MAX_TILE_EDGE` (1560).
  - Widths 1024 and 1280 give 1123 and 898, which the test names as pixel-budget caps.
- **`classifyFixed` tests**
  - A wide element on the top edge gives `band-top`, and one on the bottom edge gives `band-bottom`.
  - Narrow elements (a toast, a floating button), wide elements away from the edges, and full-height overlays give `other`.
- **`bandsOf` tests**
  - It takes the tallest band on each edge and ignores non-bands.
  - It returns zeros when there is no fixed chrome.

## Relationships
- Imports `stepsFor`, `classifyFixed` and `bandsOf` from `scripts/audit/design-manual/scripts/bands.ts`.
- Imports `stitchSegments`, `cutTiles`, `tileHeightFor` and `MAX_TILE_EDGE` from `scripts/audit/design-manual/scripts/stitch.ts`. The file header names `stitch.ts` as the module under test.
- `plan-batches.ts`, `a11y-sweep.ts` and `action-table.ts` are graph neighbours, but this file does not import or exercise them.

## Notes
- It uses `pngjs` to build and compare images.
- Pixel data is compared byte-wise (`data.equals`) for the single-segment case.
- Content rows store `row / 4` so the value fits in one byte. The checks therefore compare `Math.floor(row / 4)`, not the row itself.

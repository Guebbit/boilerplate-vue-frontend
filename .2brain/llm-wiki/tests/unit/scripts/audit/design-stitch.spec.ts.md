---
source: tests/unit/scripts/audit/design-stitch.spec.ts
source_sha256: 426717107b7e6d1ddf08456344612f6c910e566525607f476a818f7da022a0fd
context_sha256: 3ae4873502726ff0d6622cf337028c782e4b0157aa2f533c13e096f39560e61f
generated_at: 2026-12-14T09:14:16.226893+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/design-stitch.spec.ts

## Purpose
Vitest unit tests for the screenshot-stitching pipeline in `scripts/audit/design-manual/scripts/stitch.ts` and the fixed-chrome helpers in `bands.ts`. They check that a long page captured as several viewport shots is stitched into one image and then cut into overlapping tiles without losing or duplicating rows.

## Key elements
- **`flat(width, height, rgb)`**: builds a single-colour `PNG`.
- **`redAt` / `blueAt`**: read the red or blue channel at the start of a row, so a row's origin can be recovered from its pixels.
- **`shot(scrollY, viewportHeight, bandTop, bandBottom)`**: fakes a browser viewport capture. It has a top band (red 250, blue 1), a bottom band (red 10, blue 2), and content whose red value is `floor(pageRow / 4)`.
- **`counting(height)`**: builds a PNG whose red channel is `row % 251`, used to check tile origins.
- **`describe('stepsFor')`**:
  - The last step equals the browser's maximum scroll (`page - viewport`), and the first is 0.
  - The step size is the viewport minus both bands.
  - A page that fits gets one step.
  - Bands that fill the viewport throw `RangeError`.
  - No page row is left uncovered.
- **`describe('stitchSegments')`**:
  - The canvas height equals the page height.
  - The top and bottom bands each appear once, at their respective edges.
  - Every content row lands at its page position.
  - A single segment is returned unchanged.
  - An empty run throws `RangeError`.
- **`describe('cutTiles')`**:
  - No tile exceeds the height limit.
  - Neighbouring tiles share exactly the overlap.
  - Each tile starts at the row named by its `offsetY`.
  - The last tile ends at the page bottom.
  - A page that fits stays one tile.
  - A limit that cannot accommodate the overlap throws `RangeError`.
- **`describe('tileHeightFor')`**: width 390 gives `MAX_TILE_EDGE` (1560). Width 1024 gives 1123 and width 1280 gives 898.
- **`describe('classifyFixed')`**: a wide element touching the top edge is `band-top`, and one touching the bottom edge is `band-bottom`. Narrow elements, wide elements away from the edges, and full-height overlays are `other`.
- **`describe('bandsOf')`**: takes the tallest band on each edge and ignores other fixed elements. With no fixed chrome it returns `{ bandTop: 0, bandBottom: 0 }`.

## Relationships
- Imports `cutTiles`, `MAX_TILE_EDGE`, `stitchSegments` and `tileHeightFor` from `scripts/audit/design-manual/scripts/stitch.ts`, which holds the main logic under test.
- Imports `bandsOf`, `classifyFixed` and `stepsFor` from `scripts/audit/design-manual/scripts/bands.ts`. The tests feed `stepsFor` output into `stitchSegments` to simulate a real capture run.
- `plan-batches.ts`, `a11y-sweep.ts` and `action-table.ts` are graph neighbours but are not imported or exercised here.

## Notes
- Tests use synthetic `pngjs` images rather than real screenshots or a browser.
- The content red channel is stored as `row / 4` so it fits in a byte. Assertions on stitched content therefore compare against `Math.floor(row / 4)`.
- In `stitchSegments` tests, the top band is checked via the blue channel (value 1).

---
source: scripts/audit/design-manual/scripts/bands.ts
source_sha256: c3b83cedfe7547a4ed1dd39d1dc9a58e0f3fbfedce9ca5657174624a0a51d3dc
context_sha256: 4d556dd488578af28f60aa8d5103587563751dd2fc8c0a43bb88c75d29385a2f
generated_at: 2026-12-29T05:47:07.917035+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/bands.ts

## Purpose
Holds the pure arithmetic shared by both halves of the design capture: where to scroll to shoot a tall page, and which `position: fixed` elements count as repeating "bands" to cut out. It is kept free of Cypress, the DOM, disk, and any image library. The browser-side capture code can't load `pngjs`, which the stitcher needs, so the shared numbers live here.

## Key elements
- `stepsFor(pageHeight, viewportHeight, bandTop, bandBottom)` returns the scroll offsets for the shots.
  - If the page fits in the viewport (`maxScroll <= 0`), it returns `[0]`.
  - Otherwise each step advances by `viewportHeight - bandTop - bandBottom`.
  - The last offset is always `pageHeight - viewportHeight`, the browser's maximum. It overlaps the previous shot, and the stitcher overwrites the overlap with identical rows.
  - It throws `RangeError` if the bands leave no room to advance.
- `FixedBox` is the measured box of a visible fixed element: `selector`, `top`, `height`, `width`, all relative to the viewport.
- `FixedClass` is `'band-top' | 'band-bottom' | 'other'`.
  - Bands repeat in every shot and are cut.
  - `other` (toasts, floating buttons) is kept in the first shot and hidden in the rest.
- `classifyFixed(box, viewport)` sorts a box into a `FixedClass`.
  - A band must be at least half the viewport wide and touch the top or bottom edge.
  - Narrower boxes are `other`.
  - A box touching both edges is `other`.
- `bandsOf(boxes, viewport)` returns `{ bandTop, bandBottom }`, the tallest top band and tallest bottom band, so one cut covers all bands.
  - Top height is `top + height`.
  - Bottom height is `viewport.height - top`.

## Relationships
- `tests/support/e2e/design-capture.ts` is the browser-bundle consumer. It uses these helpers for scroll steps and band detection.
- `tests/unit/scripts/audit/design-stitch.spec.ts` is the unit test for the stitching side. It exercises this arithmetic without a browser.
- `src/modules/personal-tokens/tests/all-view.spec.ts` is related through the dependency graph, most likely as a spec that uses the design capture. The file itself shows no direct interaction.

## Notes
- The module doc names `stitch.ts` as the other consumer. It needs `pngjs`, which is why this arithmetic is split out.
- The top edge wins when an element touches both edges. A full-height overlay isn't something the stitcher can cut, so `other` keeps it out of the band arithmetic.
- Band thresholds are inclusive: `top <= 0` and `top + height >= viewport.height`.

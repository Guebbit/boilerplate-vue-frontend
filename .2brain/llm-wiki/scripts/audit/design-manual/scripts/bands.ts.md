---
source: scripts/audit/design-manual/scripts/bands.ts
source_sha256: c3b83cedfe7547a4ed1dd39d1dc9a58e0f3fbfedce9ca5657174624a0a51d3dc
context_sha256: 3656bc1857ae426d022c9d9874de526cb0a7e0a3be6c3b91a4b76f2b66ca559f
generated_at: 2026-12-14T07:38:43.742906+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/bands.ts

## Purpose
Browser-safe arithmetic shared by the design-capture pipeline: where to scroll when shooting a tall page in viewport-sized steps, and which `position: fixed` elements count as repeating "bands" to be cut out when stitching. It is pure (no Cypress, no DOM, no disk, no image library), so it can be imported both by browser-side capture code and by an image-library-based stitcher (`pngjs`), which cannot load in the browser bundle.

## Key elements
- `stepsFor(pageHeight, viewportHeight, bandTop, bandBottom)` returns the scroll offsets for a page.
  - Returns `[0]` if the page fits in the viewport.
  - Otherwise each step advances by `viewportHeight - bandTop - bandBottom`.
  - The final offset is the browser's maximum scroll (`pageHeight - viewportHeight`), so it overlaps the previous one.
  - Throws `RangeError` if the bands leave no room to advance.
- `FixedBox` is the measured box of a visible fixed element: `selector`, `top`, `height`, `width`, all relative to the viewport.
- `FixedClass` is the union `'band-top' | 'band-bottom' | 'other'`.
- `classifyFixed(box, viewport)` sorts a fixed element into a `FixedClass`.
  - A band must be at least half the viewport wide and touch the top or bottom edge.
  - An element touching both edges is `other`.
- `bandsOf(boxes, viewport)` returns `{ bandTop, bandBottom }`. These are the tallest top band and the tallest bottom band, so one cut covers all bands.

## Relationships
- `tests/support/e2e/design-capture.ts` is the browser-side consumer. The module header says `design-capture.ts` runs in the browser bundle and shares these numbers with the stitcher.
- `tests/unit/scripts/audit/design-stitch.spec.ts` is the unit test for the design-stitch side of the pipeline, which shares this arithmetic.

## Notes
- `other` elements (toasts, floating buttons) are not part of the band arithmetic. Per the doc comments, they are kept in the first shot and hidden in the rest.
- The overlap between the last two offsets is intentional. The stitcher overwrites it with identical rows.
- `bandTop` is measured as `top + height`. `bandBottom` is measured as `viewport.height - top`.

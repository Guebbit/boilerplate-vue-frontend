---
source: scripts/audit/design-manual/scripts/bands.ts
source_sha256: c3b83cedfe7547a4ed1dd39d1dc9a58e0f3fbfedce9ca5657174624a0a51d3dc
context_sha256: 3656bc1857ae426d022c9d9874de526cb0a7e0a3be6c3b91a4b76f2b66ca559f
generated_at: 2026-12-14T09:26:28.251523+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/bands.ts

## Purpose
Browser-safe, pure arithmetic shared by the design capture. It decides which scroll offsets to shoot for a page and which `position: fixed` elements count as repeating top/bottom "bands". It exists separately because `design-capture.ts` runs in the browser bundle, while the stitcher needs `pngjs`, which can't load there. The file has no Cypress, DOM, disk or image-library dependency.

## Key elements
- `stepsFor(pageHeight, viewportHeight, bandTop, bandBottom)` returns the scroll offsets for a page.
  - If the page fits in the viewport (`pageHeight - viewportHeight <= 0`), it returns `[0]`.
  - Otherwise each step advances by `viewportHeight - bandTop - bandBottom`.
  - The last offset is the browser's maximum scroll, so it overlaps the previous shot. The stitcher overwrites that overlap with identical rows.
  - It throws `RangeError` if the bands leave no room to advance.
- `FixedBox` is the interface for a visible fixed element's viewport-relative measurements: `selector`, `top`, `height`, `width`.
- `FixedClass` is the type `'band-top' | 'band-bottom' | 'other'`. Bands are cut from every shot. `other` elements (toasts, floating buttons) are kept in the first shot and hidden in the rest.
- `classifyFixed(box, viewport)` sorts a box into one of those classes.
  - A band must be at least half the viewport wide and touch the top or bottom edge.
  - An element touching both edges is `other`.
- `bandsOf(boxes, viewport)` returns `{ bandTop, bandBottom }`: the tallest top band and the tallest bottom band, so one cut covers all bands.

## Relationships
- `tests/support/e2e/design-capture.ts` is the browser-side consumer. Per the module doc, it shares these numbers with the stitcher.
- `tests/unit/scripts/audit/design-stitch.spec.ts` is the unit-test neighbor for the design stitching code.

## Notes
- The scroll offsets and band heights must agree between capture and stitch, so both sides use this one module.
- The final overlapping shot is intentional, not a bug.
- A full-height fixed overlay is deliberately classified as `other` so it stays out of the band arithmetic.
- `bandTop` is `top + height` of the tallest top band. `bandBottom` is `viewport.height - top` of the tallest bottom band.

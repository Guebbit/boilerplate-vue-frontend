---
source: public/images/no-image-placeholder.svg
source_sha256: f3005ea4f03bec797d8f5445593520728316208600636875253da933acba27cb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:37:16.653804+00:00
model: claude-code:claude-sonnet-5-5
---

# public/images/no-image-placeholder.svg

## Purpose
A small static SVG icon used as a generic "no image" placeholder. It draws a gray picture-frame glyph (frame, sun, and mountains) on a 64×64 canvas, so it can be shown wherever a real image is missing.

## Key elements
- **Root `<svg>`**: `viewBox="0 0 64 64"`, `fill="none"`, with no fixed width or height, so it scales to its container.
- **`<rect>`**: a rounded-corner frame (x=9, y=13, 46×38, rx=4) with a 3px `#9e9e9e` stroke and no fill.
- **`<circle>`**: a solid `#9e9e9e` dot at (23, 26) with r=4, representing the sun.
- **`<path>`**: a zigzag line (`M13 44 L25.5 31.5 L34 40 L42.5 29.5 L51 44`) with a 3px `#9e9e9e` stroke and round caps and joins, representing mountains.

## Relationships
No neighbors in the dependency graph. The file contains no references to other files, and nothing in the provided graph references it.

## Notes
- The color `#9e9e9e` is hardcoded on every element, so it can't be restyled with CSS `currentColor` and doesn't adapt to themes.
- It has no `<title>` or `<desc>`, so any accessible text must come from whatever element displays it.

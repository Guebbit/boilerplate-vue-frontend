---
source: public/images/no-image-placeholder.svg
source_sha256: f3005ea4f03bec797d8f5445593520728316208600636875253da933acba27cb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:25:05.322309+00:00
model: claude-code:claude-sonnet-5-5
---

# public/images/no-image-placeholder.svg

## Purpose
A static SVG icon used as a generic "no image" placeholder. It draws a simple picture-frame glyph (a rounded frame, a sun dot, and mountain peaks) in neutral grey, for display where a real image is missing.

## Key elements
- **Root `<svg>`**: `viewBox="0 0 64 64"`, `fill="none"`, so it scales to any size and defaults to unfilled shapes.
- **`<rect>`**: the rounded picture frame (x=9, y=13, 46×38, rx=4). It is stroked only, with `#9e9e9e` at width 3.
- **`<circle>`**: a filled `#9e9e9e` dot (center 23,26, r=4) representing the sun.
- **`<path>`**: a zigzag line (`M13 44 L25.5 31.5 L34 40 L42.5 29.5 L51 44`) representing mountains. It has a `#9e9e9e` stroke at width 3 with round caps and joins.

## Relationships
No graph neighbors. The dependency graph shows nothing that references this file or that it references. It is a standalone asset with no scripts or imports.

## Notes
- The color `#9e9e9e` is hardcoded in all three shapes. The icon does not use `currentColor`, so CSS `color` cannot recolor it. Changing the color means editing the file.
- There is no fixed `width` or `height`, so the rendered size is set by the embedding context.
- The background is transparent.

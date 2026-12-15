---
source: src/ui/organisms/ItemDetailHero.vue
source_sha256: b346f0f95268e79b4df6d4a506022ec51ced1a71e70647304d9fe77209b21a43
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:32:52.804859+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailHero.vue

## Purpose
The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile if the record's type has no picture. Beside it are the title, an optional eyebrow and a description. Whether a picture renders is decided by the `hasImage` prop, which describes the record's *type*. It is not inferred from `imageUrl`.

## Key elements
- **Props** (declared with `defineProps`, with `hasImage` destructured):
  - `title` (required): the main heading, rendered as an `<h2>`.
  - `description` (required): the body copy under the title.
  - `eyebrow?`: a small uppercase line above the title. It accepts a string, a number or null, and renders only when it is neither `undefined` nor `null`. A value of `0` or `""` therefore still renders.
  - `hasImage?`: whether this kind of record has a picture at all. It has no explicit default, because Vue casts an absent boolean prop to `false`.
  - `imageUrl?` and `thumbnailUrl?`: the record's unresolved URLs. They are read only when `hasImage` is set.
  - `imageAlt?`: alt text for the picture. It is meant to be required when `hasImage` is set, and the template falls back to `title` if it is missing.
- **Image branch** (`v-if="hasImage"`): renders `LazyImage` at 72×72 with `eager`, `rounded-xl` corners and an `elevation-4` class.
- **Fallback branch** (`v-else`): renders a gradient tile (`size-18`, which matches the 72px image box) containing the `icon` slot. It is `aria-hidden`.
- **Text column**: a `min-w-0` container with the eyebrow, title and description. Long text wraps with `wrap-anywhere`.
- **Scoped style**: `.detail-hero` sets `--glow-color` to `var(--detail-accent)`. This supplies the colour for the `.surface-glow` effect, whose structure is defined in `main.css`.

## Relationships
- No graph neighbors are listed for this file. Its template wraps content in a `CardDetail` component and renders the picture with a `LazyImage` component, which are imported directly in the file.

## Notes
- `hasImage` is separate from `imageUrl` on purpose. A product or user hero shows a picture, and when the image field is empty it shows the stand-in image that signals that. An order has no image field, so its hero keeps the icon tile by not passing `hasImage`. This avoids inventing a missing picture for a record that never had one.
- The icon tile and the image share the same 72px box, so swapping one for the other does not shift the adjacent text.
- The tile's gradient uses the `detail-accent` colour and `text-surface`. The page is expected to provide `--detail-accent`.
- `thumbnailUrl` is absent for records whose image is a remote or default URL rather than an upload, or whose digest job has not finished.

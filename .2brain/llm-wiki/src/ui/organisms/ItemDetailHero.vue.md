---
source: src/ui/organisms/ItemDetailHero.vue
source_sha256: b346f0f95268e79b4df6d4a506022ec51ced1a71e70647304d9fe77209b21a43
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:35:18.245645+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailHero.vue

## Purpose
The hero block at the top of a detail page. It shows the record's picture, or a fallback icon tile when the record type has no picture, next to the title, optional eyebrow and description. It is a Vue 3 `<script setup lang="ts">` component.

## Key elements
- **Props**
  - `title` (string): main heading, rendered as an `<h2>`.
  - `description` (string): body copy under the title.
  - `eyebrow` (`string | number | null`, optional): small uppercase line above the title. It is rendered only when it is neither `undefined` nor `null`, so `0` and `""` still render.
  - `hasImage` (boolean, optional): whether this *type* of record has a picture at all. It has no default, because Vue casts an absent boolean prop to `false`.
  - `imageUrl`, `thumbnailUrl` (`string | null`, optional): unresolved URLs. They are only read when `hasImage` is set.
  - `imageAlt` (string, optional): alt text. The template falls back to `title` when it is absent, although the prop doc says it is required whenever `hasImage` is set.
- **`icon` slot**: content for the fallback tile.
- **Image branch** (`hasImage`): a `LazyImage` at 72×72, `eager`, with `rounded-xl` corners and `elevation-4`.
- **Fallback branch**: a `size-18` gradient tile (`detail-accent` to `detail-accent/65`) marked `aria-hidden="true"`, with the `icon` slot inside it.
- **Scoped style**: sets `--glow-color` to `var(--detail-accent)` on `.detail-hero`.

## Relationships
This file has no graph neighbors, so no dependency-graph interactions are recorded. Its template uses two imported components, `CardDetail` as the outer wrapper and `LazyImage` for the picture, and it relies on the page-level `--detail-accent` variable. None of these are linked as neighbors.

## Notes
- `hasImage` is deliberately separate from `imageUrl`, and `imageUrl` being empty does not hide the image. Records with an image field (e.g. product, user) pass `hasImage` and get a picture, or a stand-in when the field is empty. Records with no image field (e.g. an order) omit it and keep the icon tile, so no missing picture is invented.
- The tile's `size-18` matches the image's 72px box, so swapping one for the other does not shift the adjacent text.
- The title and eyebrow use `wrap-anywhere`, and the text column has `min-w-0`, so long values wrap instead of overflowing.

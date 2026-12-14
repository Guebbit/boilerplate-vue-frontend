---
source: src/ui/organisms/CardDetail.vue
source_sha256: e8a5b3532b1840e755df1ac700003c83c2ab266e10e78410a3ef56f49e0d42f0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:59.967275+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardDetail.vue

## Purpose
A bare card shell that detail-page cards (`ItemDetailHero`, stat tiles, the main content card) render through. It wraps a flat, bordered `v-card` and optionally renders a heading block (title, subtitle, and an actions slot) above the content.

## Key elements
- **`inheritAttrs: false`** (via `defineOptions`) together with `v-bind="$attrs"` on the `v-card`. Caller classes and attributes land on the card itself, not on a wrapper.
- **Props**
  - `as`: the card's root tag, one of `'article' | 'aside' | 'div' | 'section'`. Defaults to `article`. It is passed to `v-card` as `tag`.
  - `title`: the heading text. The heading block renders only when it is set.
  - `subtitle`: a line under the title, rendered only when `title` is also set.
- **Slots**
  - `default`: the card content, rendered after the heading.
  - `title-actions`: controls at the end of the heading row, rendered only when `title` is set.
- **Template**: `v-card` with `variant="flat"`, `border` and `p-6` padding. The heading is an `<h3>` (`text-lg font-semibold`) in a flex row that wraps and spaces its items apart.

## Relationships
No graph neighbors are listed. The file's own doc comment names `ItemDetailHero`, the stat tiles and the main content card as the components that render through it. It uses the globally available `v-card` component and does not import anything.

## Notes
- The `title-actions` slot sits inside the `v-if="title"` block, so it is never shown without a `title`.
- The `p-6` class is hard-coded on the card, and the heading block uses a fixed `mb-5`.

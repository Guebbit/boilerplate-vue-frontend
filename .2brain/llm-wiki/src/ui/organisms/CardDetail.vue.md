---
source: src/ui/organisms/CardDetail.vue
source_sha256: e8a5b3532b1840e755df1ac700003c83c2ab266e10e78410a3ef56f49e0d42f0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:31:26.301783+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/CardDetail.vue

## Purpose
A bare card shell that detail-page cards render through. Examples are `ItemDetailHero`, stat tiles and the main content card. It wraps a bordered, flat `v-card` and can optionally render a heading block (title, subtitle and an actions slot) above the content. Detail and edit pages use that heading to open their main card.

## Key elements
- **Props**
  - `as`: the root element tag, one of `'article' | 'aside' | 'div' | 'section'`. The template falls back to `'article'` when it is unset.
  - `title`: the heading text, rendered as an `<h3>`. The heading block only renders when `title` is set.
  - `subtitle`: a line under the heading. It is shown only when `title` is also set.
- **Slots**
  - default: the card content, placed after the heading.
  - `title-actions`: controls placed at the end of the heading row.
- **`defineOptions({ inheritAttrs: false })`** with `v-bind="$attrs"` on the `v-card`. Caller classes and attributes land on the card itself, not on a wrapper.
- **Template**: `<v-card :tag=... variant="flat" border class="p-6">`. The heading row is a flex container that wraps, with the title and subtitle on the left and the `title-actions` slot on the right.

## Relationships
No graph neighbors are listed. The file's own doc comment names `ItemDetailHero`, stat tiles and the main content card as consumers. It renders the globally available `v-card` component, which it does not import.

## Notes
- The card has fixed `p-6` padding. Callers who pass `class` via `$attrs` add to that class and do not replace it.
- `title-actions` sits inside the `v-if="title"` block, so it does not render without a `title`.

---
source: src/ui/organisms/ItemDetailLayout.vue
source_sha256: 0e4c0f91091309d92448bbde6dd23bf3aa1061d9684982b11f8e4b6e40bb1cfd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:35:27.257727+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailLayout.vue

## Purpose
Shared layout skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and optional page-level actions. It also sets a per-entity accent color through a CSS custom property.

## Key elements
- **`accent` prop** (`ThemeAccent`, optional): Sets the `--detail-accent` CSS variable to `var(--v-theme-<accent>)` on the root `<section>`. Defaults to `primary`.
- **`slots` (`useSlots()`)**: Used to check which optional slots the caller provided, so empty regions are not rendered.
- **Slots**:
  - `hero`: Always rendered at the top.
  - `stats`: Rendered in a `grid grid-cols-tiles gap-4` row under the hero, only if provided.
  - default: The main card, in a `min-w-0` wrapper.
  - `aside`: Rendered in a flex column beside the main card, only if provided.
  - `actions`: Rendered in a wrapping flex row at the bottom, only if provided.

## Relationships
No graph neighbors. The header comment says `ItemDetailField`, `ItemDetailHero` and chips placed inside the layout pick up `--detail-accent` automatically. Those components are not imported here.

## Notes
- The `lg:grid-cols-detail` class is applied to the main/aside grid only when the `aside` slot is present. Without an aside, the main card takes the full width.
- Stats sit in their own row below the hero. A code comment says that placing them beside the hero stretched the hero.
- Both the main and aside wrappers use `min-w-0`, which lets grid children shrink and avoids overflow.
- `grid-cols-tiles` and `grid-cols-detail` are custom utility classes. They are not defined in this file.

---
source: src/ui/organisms/ItemDetailLayout.vue
source_sha256: 0e4c0f91091309d92448bbde6dd23bf3aa1061d9684982b11f8e4b6e40bb1cfd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:03.429631+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailLayout.vue

## Purpose
Shared page skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, an optional row of stat tiles, a main card with an optional aside, and an optional actions row. It also sets the `--detail-accent` CSS variable so descendant components (`ItemDetailField`, `ItemDetailHero`, chips) pick up a per-entity accent color automatically.

## Key elements
- **`accent` prop** (optional `ThemeAccent` type, imported from `src/ui/types.ts`): sets `--detail-accent` to `var(--v-theme-<accent>)`. Falls back to `primary`.
- **Root `<section>`**: a full-width flex column with `gap-6` that holds all regions.
- **Slots:**
  - `hero`: always rendered, at the top.
  - `stats`: rendered in a `grid grid-cols-tiles gap-4` wrapper, below the hero.
  - default: the main card, inside a `min-w-0` wrapper.
  - `aside`: rendered in a flex column next to the main card.
  - `actions`: rendered in a wrapping flex row at the bottom.
- **`slots = useSlots()`**: used to check which optional slots the caller provided. `stats`, `aside` and `actions` wrappers render only when their slot is present.

## Relationships
No graph neighbors. The doc comment names `ItemDetailField` and `ItemDetailHero` as consumers of `--detail-accent`, but this file does not import them. They read the CSS variable from inside the slots.

## Notes
- The main/aside grid gets the `lg:grid-cols-detail` class only when the `aside` slot is provided. Otherwise the main card takes the full width.
- `grid-cols-tiles` and `lg:grid-cols-detail` are custom utility classes, not stock Tailwind. They are presumably defined in the project's Tailwind config, but that config is not visible here.
- Stats sit in their own row under the hero. A code comment explains that placing them beside the hero stretched it.
- The `min-w-0` wrappers stop wide content from overflowing the grid or flex cells.

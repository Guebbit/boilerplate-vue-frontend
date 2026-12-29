---
source: src/ui/organisms/ItemDetailLayout.vue
source_sha256: 3f873fc9f4fb07fa4b2be82a0dcfdb0649d667500bdf7a19e265710d0c04455f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:15:06.261112+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailLayout.vue

## Purpose
Shared skeleton for entity detail/edit pages (product, order, user, etc.). It arranges a hero, optional stat tiles, a main card, an optional aside, and optional page-level actions. It also sets the `--detail-accent` CSS variable so detail fields, hero and chips inside it pick up the per-entity accent color. If the record failed to load, it shows an error with a retry button in place of the cards.

## Key elements
- **Props**
  - `accent?: ThemeAccent`: sets `--detail-accent` to `var(--v-theme-<accent>)`. It defaults to `primary`.
  - `failed?: boolean`: set when the record could not be loaded and none is held.
- **Emits**
  - `retry`: fired by the "Try again" button in the failed state.
- **Slots**
  - `hero`: always rendered at the top.
  - `stats`: rendered in a `grid-cols-tiles` row under the hero, only if provided.
  - default: the main card.
  - `aside`: a side column, only if provided.
  - `actions`: a wrapping flex row at the bottom, only if provided.
- **`slots` (`useSlots()`)**: lets the template skip the wrappers for `stats`, `aside` and `actions` when the caller doesn't supply them.
- **Failed state**: a `v-alert` (`data-test="item-load-failed"`) shows the `generic.record-load-failed` message. A `v-btn` (`data-test="item-retry"`) labeled `generic.retry` emits `retry`.

## Relationships
No graph neighbors. It imports only the `ThemeAccent` type from `@/ui/types.ts`, plus `vue` and `vue-i18n` (for `useI18n`). It also uses the Vuetify components `v-alert` and `v-btn`.

## Notes
- When `failed` is true, the `v-else` branch is not rendered. The default and `aside` slots are replaced by the alert. The `hero` and `stats` slots and the `actions` slot still render.
- The grid uses the `lg:grid-cols-detail` class only when an `aside` slot is provided. Otherwise it is a single column.
- Stats sit in their own row under the hero because placing them beside it stretched the hero.
- The failed state exists so a page is not left on "Loading..." and an empty form cannot be filled and saved.

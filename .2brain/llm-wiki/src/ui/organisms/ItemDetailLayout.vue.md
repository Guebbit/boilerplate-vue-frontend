---
source: src/ui/organisms/ItemDetailLayout.vue
source_sha256: 3f873fc9f4fb07fa4b2be82a0dcfdb0649d667500bdf7a19e265710d0c04455f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:39.523925+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/ItemDetailLayout.vue

## Purpose
Shared page skeleton for entity detail/edit pages (product, order, user, etc.). It arranges the hero, stat tiles, main card, optional aside and page-level actions. It also sets the `--detail-accent` CSS variable, so `ItemDetailField`, `ItemDetailHero` and chips inside it pick up the per-entity accent color. When a record fails to load, it shows an error with a retry button in place of the cards.

## Key elements
- **Props**
  - `accent?: ThemeAccent`: sets `--detail-accent` to `var(--v-theme-<accent>)`. Defaults to `primary`.
  - `failed?: boolean`: true when the record could not be loaded and none is held.
- **Emits**
  - `retry`: fired by the "Try again" button in the failed state.
- **Slots**
  - `hero`: always rendered at the top.
  - `stats`: rendered in a `grid-cols-tiles` row under the hero. The row is skipped if the slot isn't provided.
  - default: the main card.
  - `aside`: optional. When present, the grid gets `lg:grid-cols-detail`.
  - `actions`: optional flex row at the bottom.
- **Failed state**: a tonal `v-alert` (`data-test="item-load-failed"`) with the `generic.record-load-failed` message and a retry `v-btn` (`data-test="item-retry"`, label `generic.retry`).
- `useSlots()` is used to check which optional slots (`stats`, `aside`, `actions`) the caller passed. `useI18n()` supplies `t` for the failed-state text.

## Relationships
No dependency-graph neighbors. It imports only the `ThemeAccent` type from `@/ui/types.ts`, plus `vue` and `vue-i18n`. It styles children through the `--detail-accent` variable and does not import them.

## Notes
- The `hero` and `stats` slots stay visible when `failed` is true. Only the main card and aside are replaced by the alert (`v-if="failed"` / `v-else`). The `actions` row also stays visible.
- The stats tiles sit in their own row under the hero. A code comment says placing them beside the hero stretched it.
- The failed alert exists so the page doesn't sit on "Loading..." and an empty form can't be filled and saved.

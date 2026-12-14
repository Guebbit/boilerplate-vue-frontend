---
source: src/ui/molecules/RowDeletedChip.vue
source_sha256: bece90fce8275c0364b7d58fe55830b6b2d2a7501fa6f89010ca6be6bff49cf2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:26.030010+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/RowDeletedChip.vue

## Purpose
A small "Deleted" chip that soft-deletable lists (products, users, orders) show on a row whose `deletedAt` is set. The parent decides when to render it; this component only fixes its appearance and its `row-deleted` test hook.

## Key elements
- **`<script setup lang="ts">`**: Calls `useI18n()` from `vue-i18n` to get `t`. It takes no props, emits no events and declares no slots.
- **Template**: A single Vuetify `v-chip` with `size="small"`, `variant="tonal"`, `color="warning"` and the class `ml-1`. It has `data-test="row-deleted"` and its text is `t('generic.deleted')`.

## Relationships
No graph neighbors. It depends on external libraries only: `vue-i18n` for the label and Vuetify's `v-chip` for rendering. Vuetify is not imported here, so the component must be registered or auto-imported globally.

## Notes
- The label comes from the `generic.deleted` i18n key, so that key must exist in every locale.
- The `ml-1` class puts a left margin on the chip, so it is meant to sit after other inline content, such as a name.
- Tests can find the chip with the `row-deleted` `data-test` attribute.

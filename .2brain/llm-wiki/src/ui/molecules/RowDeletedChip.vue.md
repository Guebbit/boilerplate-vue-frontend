---
source: src/ui/molecules/RowDeletedChip.vue
source_sha256: bece90fce8275c0364b7d58fe55830b6b2d2a7501fa6f89010ca6be6bff49cf2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:48.058073+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/RowDeletedChip.vue

## Purpose
A small Vue component that renders the "Deleted" marker for a row in a soft-deletable list (products, users, orders) whose `deletedAt` is set. It only fixes the chip's appearance and its test hook. The caller decides when to show it.

## Key elements
- **Default export (SFC, `<script setup lang="ts">`)**: Takes no props and emits no events.
- **`t` from `useI18n()`**: Translates the label with the key `generic.deleted`.
- **Template**: A `v-chip` with `size="small"`, `variant="tonal"`, `color="warning"`, and class `ml-1`. It has the test attribute `data-test="row-deleted"`.

## Relationships
No graph neighbors. It depends on `vue-i18n` for the label. The `v-chip` tag looks like a Vuetify component, but the file doesn't import it.

## Notes
- The chip has no visibility logic, so the parent must wrap it in its own condition (for example, `v-if` on `deletedAt`).
- Tests can target the chip with `data-test="row-deleted"`.
- The label comes from the `generic.deleted` i18n key, so that key must exist in the locale files.
- The `ml-1` class adds left margin, so the chip is meant to sit after other inline content such as a name.

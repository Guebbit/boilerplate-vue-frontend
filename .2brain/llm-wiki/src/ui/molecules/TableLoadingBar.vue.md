---
source: src/ui/molecules/TableLoadingBar.vue
source_sha256: bb93b06853ae602c8582df700289b10864bab723efed1c94ac5190f458802ca3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:44.064128+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/TableLoadingBar.vue

## Purpose
A loading bar for a `v-data-table`, supplied through the table's `#loader` slot. It replaces Vuetify's built-in progress bar, which has `role="progressbar"` but no accessible name (a `serious` axe violation on every list screen). This version renders a `v-progress-linear` with an `aria-label`.

## Key elements
- **Default component (`<script setup>`)**: takes no props. It calls `useI18n()` to get `t`.
- **Template**: a single `v-progress-linear` with `absolute`, `indeterminate`, `height="2"` and `color="primary"`. Its `aria-label` is `t('generic.loading-state')`.

## Relationships
No graph neighbors. The file's only dependency is `vue-i18n` (`useI18n`), and the `v-progress-linear` component it renders comes from Vuetify. Per its doc comment, it is meant to be used by every `v-data-table` in the app through the `#loader` slot.

## Notes
- The label cannot be set globally. Vuetify component `defaults` only apply to declared props, and `aria-label` is not a declared prop of `v-progress-linear`. The `loader` slot is the supported way to get it onto the element.
- Keeping this as a component means the label is not lost when the slot markup is copied into a new table. The accessibility suite also has a single place to fail instead of one per table.
- The i18n key `generic.loading-state` must exist in the translations, since it provides the accessible name.

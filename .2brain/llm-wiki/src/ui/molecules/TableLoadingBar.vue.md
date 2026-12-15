---
source: src/ui/molecules/TableLoadingBar.vue
source_sha256: bb93b06853ae602c8582df700289b10864bab723efed1c94ac5190f458802ca3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:31:08.374618+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/TableLoadingBar.vue

## Purpose
A loading bar meant to be supplied through the `#loader` slot of a `v-data-table`. It replaces Vuetify's built-in loader, whose `v-progress-linear` has `role="progressbar"` but no accessible name. That is an unlabelled control for screen readers and a `serious` axe violation. This component renders the same kind of bar with an `aria-label`.

## Key elements
- **`<script setup>`**: calls `useI18n()` from `vue-i18n` and takes `t`. It declares no props, emits or state.
- **Template**: a single `v-progress-linear` with these settings:
  - `absolute`
  - `indeterminate`
  - `height="2"`
  - `color="primary"`
  - `aria-label` bound to `t('generic.loading-state')`

## Relationships
The dependency graph lists no neighbors. The file depends on two things:
- `vue-i18n`, for the translation function.
- Vuetify's `v-progress-linear`, which is used as a global component and not imported.

Each `v-data-table` is expected to use this component in its `loader` slot. No such consumers are visible in this file.

## Notes
- Vuetify component `defaults` can't fix the missing name globally. They only apply to declared props, and `aria-label` is not a prop of `v-progress-linear`. The `loader` slot is the supported way in, because whatever it renders replaces the internal bar.
- The file is a component so that every table gets the label by using it. Copying the markup inline risks dropping the label, and keeping it here gives the accessibility suite one place to fail.
- The label depends on the `generic.loading-state` translation key existing.

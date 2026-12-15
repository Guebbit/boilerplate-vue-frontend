---
source: tests/unit/ui/sort-select.spec.ts
generated_at: 2026-12-15T05:42:11.479290+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/sort-select.spec.ts

## Purpose
Vitest unit spec for the `SortSelect.vue` molecule. It checks that the component puts the default order first (with a `null` value, not `undefined`), followed by the caller's options. It also checks that it works as a plain `v-model` wrapper around Vuetify's `VSelect`.

## Key elements
- `mountSelect(modelValue = null)` is a helper that mounts `SortSelect` with the Vuetify plugin. It passes `label: 'Sort by'`, `defaultLabel: 'Newest first'`, one option (`{ value: '-price', title: 'Price: high to low' }`) and the given `modelValue`.
- Test "offers the default order first…" finds the inner `VSelect` and asserts that its `items` prop equals `[{ value: null, title: 'Newest first' }, { value: '-price', title: 'Price: high to low' }]`.
- Test "forwards the model to the select…" mounts with `'-price'` and asserts that `VSelect`'s `modelValue` prop is `'-price'`. It then emits `update:modelValue` with `null` from the `VSelect` and asserts that the wrapper re-emits `[[null]]`.

## Relationships
The graph lists no neighbors, so this file has no tracked dependency-graph links. It imports the following directly:
- `@/ui/molecules/SortSelect.vue`, the component under test.
- `@/ui/vuetify`, the Vuetify plugin installed in each mount.
- `VSelect` from `vuetify/components`, used to locate and inspect the inner select.
- `mount` from `@vue/test-utils`, and `describe`, `it` and `expect` from `vitest`.

## Notes
- The default item's value is `null`, which matches the default `modelValue` in `mountSelect`.
- The tests inspect the `VSelect` props and events, not the rendered DOM.

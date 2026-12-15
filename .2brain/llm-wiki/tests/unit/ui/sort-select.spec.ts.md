---
source: tests/unit/ui/sort-select.spec.ts
generated_at: 2026-12-14T12:46:05.596381+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/sort-select.spec.ts

## Purpose
Vitest unit tests for the `SortSelect.vue` molecule. They check that it puts the default order first with a `null` value, then the caller's options, and that it passes `v-model` straight through to Vuetify's `VSelect`.

## Key elements
- `mountSelect(modelValue = null)`: a helper that mounts `SortSelect` with the `vuetify` plugin and these props: `label: 'Sort by'`, `defaultLabel: 'Newest first'`, one option `{ value: '-price', title: 'Price: high to low' }`, and the given `modelValue`.
- Test "offers the default order first…": finds the `VSelect` and checks that its `items` prop equals `[{ value: null, title: 'Newest first' }, { value: '-price', title: 'Price: high to low' }]`.
- Test "forwards the model…": mounts with `'-price'` and checks that `VSelect`'s `modelValue` prop is `'-price'`. It then emits `update:modelValue` with `null` from the `VSelect` and checks that the wrapper re-emits `[[null]]`.

## Relationships
The graph shows no neighbors, so the file has no tracked dependency-graph interactions. From its imports, it uses:
- `@/ui/molecules/SortSelect.vue`, the component under test.
- `@/ui/vuetify`, the Vuetify plugin instance used for mounting.
- `VSelect` from `vuetify/components`, which is located in the mounted tree and inspected.
- `@vue/test-utils` and `vitest`, the test tooling.

## Notes
- The default option's value is `null`, not `undefined`, as the file header comment states.
- The tests inspect the inner `VSelect`'s props and emitted events. They don't render or interact with the DOM.

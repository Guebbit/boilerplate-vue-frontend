---
source: tests/unit/ui/sort-select.spec.ts
generated_at: 2026-12-14T09:29:46.126926+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/sort-select.spec.ts

## Purpose
Vitest unit spec for the `SortSelect.vue` molecule (`src/ui/molecules/SortSelect.vue`). It checks that the component builds its item list with the default order first (value `null`, not `undefined`) followed by the caller's options, and that it passes `v-model` straight through to Vuetify's `VSelect`.

## Key elements
- `mountSelect(modelValue = null)` — helper that mounts `SortSelect` with the Vuetify plugin and these props: `label: 'Sort by'`, `defaultLabel: 'Newest first'`, one option (`-price` / "Price: high to low"), and the given `modelValue`.
- Test "offers the default order first…" — finds the `VSelect` and asserts its `items` prop equals `[{ value: null, title: 'Newest first' }, { value: '-price', title: 'Price: high to low' }]`.
- Test "forwards the model…" — mounts with `'-price'` and asserts `VSelect`'s `modelValue` prop is `'-price'`. It then emits `update:modelValue` with `null` from the `VSelect` and asserts the wrapper re-emits `[[null]]`.

## Relationships
- No graph neighbors are listed.
- It imports the component under test via the `@/ui/molecules/SortSelect.vue` alias, the shared Vuetify instance via `@/ui/vuetify`, and `VSelect` from `vuetify/components` to locate the inner select.

## Notes
- The tests use `findComponent(VSelect)` and its props and emitted events, not rendered DOM, so they depend on `SortSelect` wrapping `VSelect` directly.
- The default entry's value must be `null`. `toEqual` treats `undefined` and a missing property as equal to each other, but `null` is distinct from both, so it would not match `undefined`.

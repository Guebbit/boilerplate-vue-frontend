---
source: tests/unit/ui/sort-select.spec.ts
source_sha256: f7381d57640e74890f622200f94fc3a94ac8f646fe4c155c7658ab764de13421
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:33:49.644731+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/sort-select.spec.ts

## Purpose
Vitest unit tests for the `SortSelect.vue` molecule. They check that it lists the default order first (with a `null` value rather than `undefined`), followed by the caller's options, and that it passes `v-model` straight through to Vuetify's `VSelect`.

## Key elements
- `mountSelect(modelValue = null)` is a helper that mounts `SortSelect` with these props: `label: 'Sort by'`, `defaultLabel: 'Newest first'`, one option (`{ value: '-price', title: 'Price: high to low' }`) and the given `modelValue`. It installs the `vuetify` plugin globally.
- Test "offers the default order first, with a null value, then the options":
  - It finds the inner `VSelect` and reads its `items` prop.
  - It expects `[{ value: null, title: 'Newest first' }, { value: '-price', title: 'Price: high to low' }]`.
- Test "forwards the model to the select, and its change back out":
  - It mounts with `'-price'` and expects the `VSelect` `modelValue` prop to be `'-price'`.
  - It then emits `update:modelValue` with `null` from the `VSelect`. It expects `SortSelect` to re-emit `update:modelValue` with `[[null]]`.

## Relationships
- The dependency graph lists no neighbors for this file, so it has no tracked interactions with other files in the graph.
- Outside the graph, it imports the component under test (`@/ui/molecules/SortSelect.vue`) and the Vuetify instance (`@/ui/vuetify`), which it installs as a plugin. It also uses `VSelect` from `vuetify/components`, `mount` from `@vue/test-utils`, and `describe`/`it`/`expect` from `vitest`.

## Notes
- The default option's value must be `null`. The test uses `toEqual` on the full items array, so the item shape and order are both asserted.
- The tests inspect `VSelect` props and events, not rendered DOM.

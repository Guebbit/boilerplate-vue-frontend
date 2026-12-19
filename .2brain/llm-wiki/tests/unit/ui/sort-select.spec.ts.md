---
source: tests/unit/ui/sort-select.spec.ts
generated_at: 2026-12-19T04:49:24.421066+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/sort-select.spec.ts

## Purpose
Vitest unit tests for the `SortSelect.vue` molecule. They check that it puts the default order first with a `null` value, then the caller's options, and that it passes `v-model` through to Vuetify's `VSelect`.

## Key elements
- `mountSelect(modelValue = null)`: test helper. It mounts `SortSelect` with the label `'Sort by'`, the default label `'Newest first'`, and one option (`-price`, "Price: high to low"). It installs the shared `vuetify` plugin.
- Test "offers the default order first…": reads the `items` prop of the inner `VSelect`. It expects `[{ value: null, title: 'Newest first' }, { value: '-price', title: 'Price: high to low' }]`.
- Test "forwards the model…": mounts with `'-price'` and checks the `VSelect` `modelValue` prop is `'-price'`. It then emits `update:modelValue` with `null` from the `VSelect`. It expects the wrapper to re-emit `[[null]]`.

## Relationships
This file has no graph neighbors. It imports these modules directly:
- `@/ui/molecules/SortSelect.vue`, the component under test.
- `@/ui/vuetify`, used as the plugin in the mount options.
- `vuetify/components`, which supplies `VSelect` for locating the inner select with `findComponent`.
- `vitest` and `@vue/test-utils`, for the test runner and mounting.

## Notes
- The default option's value is `null`, not `undefined`. The file header calls this out, and the test asserts it with `toEqual`.
- The tests inspect the `VSelect` props and emitted events. They do not render or interact with the dropdown.

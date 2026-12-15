---
source: src/ui/molecules/SortSelect.vue
source_sha256: c3b7c2c817d73b068f038ab967620d603bedb248611169a8ff46c7db640e8e43
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:52.410375+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/SortSelect.vue

## Purpose
The "Sort by" picker for lists displayed as cards rather than a table. It wraps a `v-select` over a small set of server sort tokens (e.g. `-price`, `title`) and adds a leading entry for the default order. It does no i18n of its own, so all labels arrive already translated. A table sorts from its column headers instead.

## Key elements
- **Props** (destructured from `defineProps`):
  - `label: string`: translated label for the select.
  - `defaultLabel: string`: translated name of the default order, shown as the first entry.
  - `options: { value: string; title: string }[]`: the orders on offer. `value` is the API sort token and `title` is its wording.
- **`modelValue`** (`defineModel<string | null>`, default `null`): the chosen sort token, or `null` for the default order.
- **`items`** (computed): `[{ value: null, title: defaultLabel }, ...options]`.
- **Template**: a single `v-select` bound to `modelValue`, with `item-title="title"`, `item-value="value"`, `hide-details` and `data-test="sort-select"`.

## Relationships
No graph neighbors. The component imports only `computed` from `vue` and renders Vuetify's `v-select`. Parent components supply the label, the default label, the options and the `v-model`.

## Notes
- The default order is `null`, not `undefined`, because Vuetify reads an `undefined` item value as "use the title".
- The default entry is always first. Callers must not include their own default option in `options`.
- The `data-test="sort-select"` attribute is the hook for tests.

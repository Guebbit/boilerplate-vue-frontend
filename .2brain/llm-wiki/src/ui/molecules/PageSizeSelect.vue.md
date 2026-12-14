---
source: src/ui/molecules/PageSizeSelect.vue
source_sha256: 3f435515f35d6b9cebe67ef71179de9fb38f930be6502e265bbfd74651c4db78
context_sha256: 9598f032eb440691dd410655ef8baac7e12448988d1109418d0269bce41ee842
generated_at: 2026-12-14T08:33:22.227863+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/PageSizeSelect.vue

## Purpose
A reusable page-size picker for paginated lists. It wraps a Vuetify `v-select` over a small set of row counts and binds directly to a search composable's `pageSize` ref, so each list doesn't repeat the same markup.

## Key elements
- **`modelValue`** (`defineModel<number | undefined>`, required): the current page size. It is typed as possibly `undefined` because some callers' filter types make `pageSize` optional, though all current callers initialise it.
- **`label` prop** (optional string): an already-translated label. If omitted, the component uses `t('generic.page-size')`.
- **`sizes` prop** (optional `number[]`): the row counts to offer. Defaults to `DEFAULT_PAGE_SIZES`.
- **Template**: a `v-select` whose items are built from `sizes` as `{ value, label: String(value) }`. It uses `item-title="label"` and `item-value="value"`, sets `hide-details`, and carries `data-test="page-size"`.

## Relationships
- Imports `DEFAULT_PAGE_SIZES` from `src/ui/molecules/page-size-options.ts` as the default for the `sizes` prop.
- Uses `useI18n` from `vue-i18n` to translate the default label.

## Notes
- The label is not translated inside the component when a `label` prop is passed, so callers must supply already-translated text.
- The `data-test="page-size"` attribute is fixed. It is the hook for tests.

---
source: src/ui/molecules/PageSizeSelect.vue
source_sha256: 3f435515f35d6b9cebe67ef71179de9fb38f930be6502e265bbfd74651c4db78
context_sha256: 9598f032eb440691dd410655ef8baac7e12448988d1109418d0269bce41ee842
generated_at: 2026-12-14T11:30:43.842137+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/PageSizeSelect.vue

## Purpose
A reusable page-size picker for paginated lists. It wraps a `v-select` over a small set of row counts and binds directly to a search composable's `pageSize` ref. This replaces the same markup that every paginated list had repeated.

## Key elements
- **`label` prop** (optional): an already-translated label string. If omitted, the component uses `t('generic.page-size')`.
- **`sizes` prop** (optional, `number[]`): the row counts to offer. Defaults to `DEFAULT_PAGE_SIZES`.
- **`modelValue`** (`defineModel<number | undefined>`, required): the current page size, used with `v-model`. It is typed `undefined`-able because some callers' filter types make `pageSize` optional.
- **Template**: a `v-select` with these settings:
  - Items are built from `sizes` as `{ value, label: String(value) }`.
  - `item-title="label"` and `item-value="value"`.
  - `hide-details`.
  - `data-test="page-size"`.

## Relationships
- Imports `DEFAULT_PAGE_SIZES` from `src/ui/molecules/page-size-options.ts` for the default `sizes` prop.
- Uses `useI18n` from `vue-i18n` for the default label.

## Notes
- The `data-test="page-size"` attribute is fixed, so tests can locate the select in any list that uses it.
- Callers should pass `label` only when they need different wording. They should pass already-translated text, because the component does not translate it.
- The doc comment says every current caller always initialises `pageSize`, even though the model type allows `undefined`.

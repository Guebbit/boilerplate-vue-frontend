---
source: src/ui/composables/use-deleted-filter-options.ts
source_sha256: a864c327a4380a34432a451ca12341d40ec279fb7ee95ffcf01562fc82603077
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:26:39.732406+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-deleted-filter-options.ts

## Purpose
Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). It also supplies a helper that keeps the default `exclude` out of the URL.

## Key elements
- `DeletedFilter`: type `'exclude' | 'include' | 'only'`. It is declared locally rather than imported from the API contract. The consuming lists pass it to their own contract-typed calls, so any drift fails `vue-tsc` there.
- `DeletedFilterOption`: interface `{ value: DeletedFilter; label: string }` for one select option.
- `useDeletedFilterOptions()`: returns a `ComputedRef<DeletedFilterOption[]>` of the three options. Labels come from vue-i18n keys `generic.filter-deleted-live`, `generic.filter-deleted-include` and `generic.filter-deleted-only`. They re-translate when the locale changes. Bind the result to a `v-select`'s `:items`.
- `useDeletedFilterChoice(get, set)`: returns a `WritableComputedRef<DeletedFilter>` for `v-model` on the select.
  - Reading returns `get() ?? 'exclude'`.
  - Writing `'exclude'` calls `set(undefined)`. Any other value is passed through unchanged.

## Relationships
No graph neighbors. It depends only on `vue` (`computed`) and `vue-i18n` (`useI18n`). The call sites (product, user and order lists) are not part of the provided graph.

## Notes
- Use the two composables together. The select displays `exclude` while the store's filter is `undefined`, and picking `exclude` clears the filter again, so the default never appears in the URL.
- `useDeletedFilterOptions` calls `useI18n()`, so it must run inside a component `setup` (or an equivalent i18n-aware context).

---
source: src/ui/composables/use-deleted-filter-options.ts
source_sha256: a864c327a4380a34432a451ca12341d40ec279fb7ee95ffcf01562fc82603077
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:30.528534+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-deleted-filter-options.ts

## Purpose
Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). The two composables are meant to be used together at the call site.

## Key elements
- `DeletedFilter` — type `'exclude' | 'include' | 'only'`. Declared locally rather than imported from the contract; the consuming lists pass it into their own contract-typed calls, so any drift is caught by `vue-tsc` there.
- `DeletedFilterOption` — interface `{ value: DeletedFilter; label: string }` for one select option.
- `useDeletedFilterOptions()` — returns a `ComputedRef<DeletedFilterOption[]>` for a `v-select`'s `:items`. Labels come from `useI18n()` (`generic.filter-deleted-live`, `generic.filter-deleted-include`, `generic.filter-deleted-only`) and re-translate on locale change.
- `useDeletedFilterChoice(get, set)` — returns a `WritableComputedRef<DeletedFilter>` for direct `v-model` use. Reading gives `get() ?? 'exclude'`. Writing `exclude` calls `set(undefined)`; any other choice is passed through unchanged.

## Relationships
No graph neighbors. It depends only on `vue` (`computed`) and `vue-i18n` (`useI18n`). Per its docs, it is consumed by the products, users, and orders lists.

## Notes
- The select displays `exclude` while the filter is absent, and picking `exclude` clears the filter again. This keeps the API's default value out of the URL.
- `get` and `set` are callbacks, so the composable is not tied to any particular store or filters object.

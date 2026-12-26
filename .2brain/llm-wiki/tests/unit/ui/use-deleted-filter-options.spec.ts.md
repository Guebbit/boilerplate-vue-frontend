---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
source_sha256: 79d2a4fd06af38177fb9ba8a5441d818d15aed6334c409beebe9842704b45ac2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:33:57.411920+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Unit tests for `useDeletedFilterChoice`, the model behind the "Deleted" select shared by the products, users and orders lists. The API's default is `exclude`, so the select displays `exclude` while the store's filter is absent. Picking `exclude` clears the filter again. These tests pin down that mapping.

## Key elements
- `setup(start?)`: test helper. It holds a `ref<DeletedFilter | undefined>` and passes `useDeletedFilterChoice` a getter and a setter over it. It returns both `filter` (for assertions) and `choice` (the composable's result).
- Test "reads an absent filter as exclude, and a set one as itself": with no filter, `choice.value` is `'exclude'`. After `filter.value = 'only'`, `choice.value` is `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value": starting from `'include'`, setting `choice.value = 'exclude'` leaves `filter.value` as `undefined`. Setting `choice.value = 'only'` stores `'only'`.

## Relationships
The file has no graph neighbors. It imports `useDeletedFilterChoice` and the `DeletedFilter` type from a composable module (`use-deleted-filter-options.ts` under the UI composables), which is the code under test. It also uses `vitest` and Vue's `ref`.

## Notes
- `choice` is a writable value, as the tests read and assign `choice.value`. It takes a getter and a setter callback instead of a store, so the tests need no store.
- The values seen in the tests are `'exclude'`, `'include'` and `'only'`.

---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
source_sha256: 79d2a4fd06af38177fb9ba8a5441d818d15aed6334c409beebe9842704b45ac2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:02:41.699157+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Vitest unit tests for `useDeletedFilterChoice`, the model behind the "Deleted" select shared by the products, users and orders lists. The API's default is `exclude`, so the select shows `exclude` while the store's filter is absent. Picking `exclude` clears the filter again.

## Key elements
- `setup(start?)`: test helper. It puts a `ref<DeletedFilter | undefined>` holding `start` behind the composable's getter and setter. It returns `{ filter, choice }`, so tests can assert on the underlying filter as well as the composable's value.
- Test "reads an absent filter as exclude, and a set one as itself": with no filter, `choice.value` is `'exclude'`. After `filter.value = 'only'`, `choice.value` is `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value": starting from `'include'`, setting `choice.value = 'exclude'` leaves `filter.value` undefined. Setting `choice.value = 'only'` stores `'only'`.

## Relationships
The file has no graph neighbors. It imports `useDeletedFilterChoice` and the `DeletedFilter` type from the composable module `@/ui/composables/use-deleted-filter-options.ts`, which is the code under test. Its only other dependencies are `vitest` and `vue`'s `ref`.

## Notes
- The composable takes a getter and a setter instead of a store. The tests use a plain `ref` in place of the real store.
- The filter values seen here are `'exclude'`, `'include'` and `'only'`. `undefined` stands for "no filter" and displays as `'exclude'`.

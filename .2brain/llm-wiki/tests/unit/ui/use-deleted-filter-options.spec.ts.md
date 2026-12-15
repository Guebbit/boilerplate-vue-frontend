---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
generated_at: 2026-12-15T05:42:31.111502+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Vitest unit tests for `useDeletedFilterChoice`, the model behind the "Deleted" select shared by the products, users and orders lists. `exclude` is the API's default, so the select shows it while the store's filter is absent, and picking it clears the filter again.

## Key elements
- `setup(start?)`: test helper. It holds a `ref<DeletedFilter | undefined>` and passes `useDeletedFilterChoice` a getter and a setter over that ref. It returns `{ filter, choice }`, so tests can assert on the underlying filter.
- Test "reads an absent filter as exclude, and a set one as itself": with no filter, `choice.value` is `'exclude'`. After `filter.value = 'only'`, `choice.value` is `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value": starting from `'include'`, setting `choice.value = 'exclude'` leaves `filter.value` as `undefined`. Setting `choice.value = 'only'` stores `'only'`.

## Relationships
- The file has no graph neighbors, so it has no tracked dependency links to other files in the graph.
- It imports `useDeletedFilterChoice` and the `DeletedFilter` type from `@/ui/composables/use-deleted-filter-options.ts`, the code under test, but that file is not a graph neighbor.
- It uses `ref` from `vue` and `describe`, `it` and `expect` from `vitest`.

## Notes
- The composable takes a getter and a setter rather than a store, so the tests need no store or component.
- `choice` is a writable value, since the tests assign to `choice.value`.
- The values seen in the tests are `'exclude'`, `'include'` and `'only'`.

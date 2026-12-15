---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
generated_at: 2026-12-14T12:46:52.171776+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Unit tests for `useDeletedFilterChoice`, the model behind the "Deleted" select shared by the products, users and orders lists. `exclude` is the API's default, so the select shows it while the store's filter is absent, and picking it clears the filter again.

## Key elements
- `setup(start?)`: test helper. It holds a `ref<DeletedFilter | undefined>` seeded with `start`. It builds the composable with a getter and a setter over that ref. It returns `{ filter, choice }`, so tests can both drive the choice and inspect the underlying filter.
- Test "reads an absent filter as exclude, and a set one as itself": an undefined filter gives `choice.value === 'exclude'`. After `filter.value = 'only'`, `choice.value` is `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value": starting from `'include'`, setting `choice.value = 'exclude'` leaves `filter.value` undefined. Setting `choice.value = 'only'` stores `'only'`.

## Relationships
- This file has no graph neighbors. It is a standalone spec.
- It imports `useDeletedFilterChoice` and the `DeletedFilter` type from `@/ui/composables/use-deleted-filter-options.ts`, the code under test. That module is not a graph neighbor.
- It uses `vitest` for the test runner and assertions, and Vue's `ref` for the backing filter state.

## Notes
- The composable takes a getter and a setter rather than a store. The tests stand in for the store with a plain `ref`.
- The tests use `include`, `only` and `exclude` as `DeletedFilter` values. `exclude` is the only value that maps to an absent (undefined) filter.

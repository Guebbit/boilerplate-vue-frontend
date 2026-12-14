---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
generated_at: 2026-12-14T09:30:30.295385+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Vitest unit tests for `useDeletedFilterChoice`, the composable behind the "Deleted" select shared by the products, users and orders lists. It verifies that `exclude` (the API's default) is shown while the store's filter is absent, and that picking `exclude` clears the filter again.

## Key elements
- `setup(start?)` — test helper. Creates a `ref<DeletedFilter | undefined>` seeded with `start`, wires it into `useDeletedFilterChoice` via a getter and a setter, and returns `{ filter, choice }` so assertions can inspect the underlying filter.
- Test "reads an absent filter as exclude, and a set one as itself" — an undefined filter yields `choice.value === 'exclude'`. After `filter.value = 'only'`, `choice.value` is `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value" — starting from `'include'`, setting `choice.value = 'exclude'` makes `filter.value` undefined. Setting `'only'` stores `'only'`.

## Relationships
- This file has no graph neighbors. It imports `useDeletedFilterChoice` and the `DeletedFilter` type from the composable module `@/ui/composables/use-deleted-filter-options.ts`, which is the only module under test.
- Uses `vitest` (`describe`, `it`, `expect`) and Vue's `ref`.
- The filter is a local `ref` standing in for the store's filter state. No store or component is involved.

## Notes
- The composable takes a getter and a setter rather than a ref, so it can be bound to any store field.
- The tests cover only the values `'exclude'`, `'include'` and `'only'`, plus the absent state.

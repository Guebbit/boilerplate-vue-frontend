---
source: tests/unit/ui/use-deleted-filter-options.spec.ts
generated_at: 2026-12-19T04:49:43.592298+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-deleted-filter-options.spec.ts

## Purpose
Unit tests for `useDeletedFilterChoice`, the model behind the "Deleted" select shared by the products, users and orders lists. The API's default is `exclude`, so the select shows `exclude` while the store's filter is absent. Picking `exclude` clears the filter again.

## Key elements
- `setup(start?)` — test helper. It holds a `DeletedFilter` in a Vue `ref`, builds the composable from a getter and a setter over that ref, and returns `{ filter, choice }` so tests can assert on both.
- Test "reads an absent filter as exclude, and a set one as itself" — an undefined filter reads as `'exclude'`. After `filter.value = 'only'`, `choice.value` reads `'only'`.
- Test "clears the filter when exclude is picked, and stores any other value" — starting from `'include'`, setting `choice.value = 'exclude'` makes `filter.value` undefined. Setting `'only'` stores `'only'`.

## Relationships
This file has no graph neighbors. It imports `useDeletedFilterChoice` and the `DeletedFilter` type from `@/ui/composables/use-deleted-filter-options.ts`, which is the only code under test. It also uses `vitest` and Vue's `ref`.

## Notes
- The composable takes a getter and a setter rather than a store. The tests stand in for the store with a local `ref`.
- `choice` is a writable ref-like value: the tests read and assign `choice.value`.
- The filter values seen in the tests are `'exclude'`, `'include'` and `'only'`, with `undefined` meaning no filter.

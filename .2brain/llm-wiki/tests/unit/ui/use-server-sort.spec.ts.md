---
source: tests/unit/ui/use-server-sort.spec.ts
source_sha256: e394e7d14916ba1f3f1f2ca747d76d6dce9c0eba2520be8d64c0c9536c994ce4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:03:24.028739+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`). The composable exposes a single `filters.sort` CSV string through two editors, a table header (`sortBy`) and a select (`choice`). Each editor re-searches from page 1 when it changes the sort. The tests pin down how each view reads and writes that value.

## Key elements
- `setup(sort?)`: test helper. It builds a `ref` of filters (`{ text: 'oak' }`, plus `sort` if given) and a `vi.fn()` `apply` spy. It then calls `useServerSort({ filters, apply })` and returns `filters`, `apply`, and the composable's return values.
- Read test: a stored `'-price'` reads as `sortBy` = `[{ key: 'price', order: 'desc' }]` and `choice` = `'-price'`.
- Empty read test: no sort reads as `sortBy` = `[]` and `choice` = `null`.
- Header write test: setting `sortBy` to `[{ key: 'title', order: 'asc' }]` stores `sort: 'title'`. The test checks that `text` is kept and `apply` is called once.
- Clear test: setting `sortBy` to `[]` deletes the `sort` key instead of storing an empty value. Other filters are kept and `apply` is called once.
- Select write test: setting `choice` to `'-price'` stores it. Setting it to `null` removes `sort` (the default order). `apply` is called twice in total.

## Relationships
The file has no graph neighbors. It imports `useServerSort` (the unit under test) via the `@/ui/composables/use-server-sort.ts` alias, plus `vitest` and Vue's `ref`.

## Notes
- The CSV format is a column name with an optional `-` prefix for descending. An ascending sort has no prefix.
- Clearing a sort removes the `sort` property from `filters`. It never sets it to an empty string or `undefined`. The tests check this with `'sort' in filters.value`.
- Every write calls `apply` exactly once. The tests don't check the page-1 reset directly, only that `apply` fires.

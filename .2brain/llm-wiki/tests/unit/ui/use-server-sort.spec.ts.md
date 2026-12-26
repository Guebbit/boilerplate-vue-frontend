---
source: tests/unit/ui/use-server-sort.spec.ts
source_sha256: e394e7d14916ba1f3f1f2ca747d76d6dce9c0eba2520be8d64c0c9536c994ce4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:34:18.162849+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`). The composable keeps a single `filters.sort` CSV string behind two editors, a table header and a select. Each editor re-searches from page 1 when it changes the sort. These tests check how the CSV is read and written, and that the `apply` callback fires.

## Key elements
- **`setup(sort?)`** is a local helper. It builds a `ref` of filters (`{ text: 'oak' }`, plus `sort` if given) and a `vi.fn()` `apply` mock. It calls `useServerSort({ filters, apply })` and returns `filters`, `apply` and the composable's return values.
- **Reading tests:**
  - `'-price'` reads as table model `sortBy = [{ key: 'price', order: 'desc' }]` and as select `choice = '-price'`.
  - No sort reads as `sortBy = []` and `choice = null`.
- **Header-click test:** assigning `sortBy.value = [{ key: 'title', order: 'asc' }]` stores `sort: 'title'`, keeps `text: 'oak'`, and calls `apply` once.
- **Clearing test:** assigning `sortBy.value = []` removes the `sort` key from `filters` instead of storing an empty value. `text` is kept and `apply` is called once.
- **Select test:** assigning `choice.value = '-price'` stores `sort: '-price'`. Assigning `null` removes the `sort` key (the default order). `apply` is called twice in total.

## Relationships
It has no graph neighbors. It imports `useServerSort` from the `@/ui/composables/use-server-sort.ts` module, plus `ref` from `vue` and the Vitest helpers.

## Notes
- The `sort` CSV uses a `-` prefix for descending order and no prefix for ascending.
- "No sort" is represented by the absence of the `sort` key, not by an empty string. The tests check this with `'sort' in filters.value`.

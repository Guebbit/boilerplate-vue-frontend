---
source: src/ui/composables/use-server-sort.ts
generated_at: 2026-12-14T11:27:59.404644+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-server-sort.ts

## Purpose
A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two things that edit it: a table's `v-model:sort-by` and a plain select. Any edit restarts the search from page 1, because the server sorts the whole result and a page number from the old order is meaningless.

## Key elements
- `useServerSort({ filters, apply })`: the composable. Returns `{ sortBy, choice }`.
- `ServerSortOptions<TFilters extends { sort?: string }>`: input. `filters` is a `Ref<TFilters>` of which only `sort` is read or written. `apply` is the page's search-from-page-1 handler (`useListSearch().handleSearch`).
- `ServerSort`: output interface with two writable computeds.
  - `sortBy: WritableComputedRef<SortByModel>`: for a table's `v-model:sort-by`. It reads with `sortByFromCsv(filters.sort)` and writes with `csvFromSortBy(value)`.
  - `choice: WritableComputedRef<string | null>`: for a select. It reads the raw CSV, or `null` when unset, and writes `value ?? undefined`.
- `write(csv)` (internal): copies `filters.value`, then sets or deletes `sort`. It reassigns `filters.value` with the copy and calls `apply()`.

## Relationships
- `scripts/lighthouse/evaluate.ts` is a graph neighbor. This file shows no direct interaction with it.

## Notes
- The sort conversion helpers (`csvFromSortBy`, `sortByFromCsv`) and the `SortByModel` type come from `@/infrastructure/utils/sort.ts`.
- An `undefined` sort is deleted from the filters instead of stored, so the URL and request never carry an empty `sort=`.
- `filters.value` is replaced with a new object on each write, not mutated in place.
- The `apply()` result is discarded (`void apply()`), so any returned promise is not awaited.

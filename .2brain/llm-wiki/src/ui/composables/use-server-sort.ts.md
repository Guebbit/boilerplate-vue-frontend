---
source: src/ui/composables/use-server-sort.ts
source_sha256: f5fa215ac8f06561d028d65364ff12bf9aed896f15eb735fe8f9320135600794
context_sha256: db7a32aaf1f6be7c4256e403080ed2dd6e74841295608cadecd7e337777ee129
generated_at: 2026-12-14T08:30:45.406899+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-server-sort.ts

## Purpose
A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two UI controls that edit it: a table's `v-model:sort-by` and a plain select. Any edit restarts the search from page 1, because the server sorts the whole result set and a later page of the old order is meaningless.

## Key elements
- `useServerSort({ filters, apply })`: the composable. Returns `{ sortBy, choice }`.
- `ServerSortOptions<TFilters>`: input type.
  - `filters`: a `Ref` to the store's live filters. Only the `sort` field is read or written.
  - `apply`: the page's search-from-page-1 handler (`useListSearch().handleSearch`).
- `ServerSort`: return type.
  - `sortBy`: a `WritableComputedRef<SortByModel>` for the table's `v-model:sort-by`. It reads through `sortByFromCsv` and writes through `csvFromSortBy`.
  - `choice`: a `WritableComputedRef<string | null>` for a select. It holds the raw CSV, or `null` for the default order.
- `write` (internal): copies `filters.value`, sets or deletes `sort`, assigns the copy back to `filters.value`, then calls `apply()`.

## Relationships
- `scripts/lighthouse/evaluate.ts` is a graph neighbor, but this file shows no direct interaction with it.

## Notes
- An `undefined` CSV deletes the `sort` key instead of storing it, so neither the URL nor the request carries an empty `sort=`.
- Both setters go through `write`, so setting either model triggers a re-search. Writes replace `filters.value` with a new object rather than mutating it.
- The `apply()` result is discarded (`void apply()`), so it is not awaited.
- Setting `choice` to `null` clears the sort.

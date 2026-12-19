---
source: tests/unit/ui/use-server-sort.spec.ts
generated_at: 2026-12-19T06:49:36.880980+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable. The composable keeps a single `filters.sort` CSV string in sync with two editors, a table header (`sortBy`) and a select (`choice`). Each editor re-runs the search from page 1 through an `apply` callback when it changes the sort.

## Key elements
- `setup(sort?)`: test helper. It builds a `ref` of filters (`{ text: 'oak' }`, plus `sort` when one is given) and a `vi.fn()` `apply` spy. It then returns `filters`, `apply`, and whatever `useServerSort({ filters, apply })` returns (`sortBy`, `choice`).
- Read tests:
  - A stored `'-price'` reads as the table model `[{ key: 'price', order: 'desc' }]` and as the select value `'-price'`.
  - No sort reads as `[]` for the table model and `null` for the select value.
- Header write tests:
  - Setting `sortBy` to `[{ key: 'title', order: 'asc' }]` stores `sort: 'title'` and keeps the other filters (`text: 'oak'`). It calls `apply` exactly once.
  - Setting `sortBy` to `[]` deletes the `sort` key instead of storing an empty value. The other filters are kept and `apply` is called once.
- Select write test: setting `choice` to `'-price'` stores it. Setting it to `null` removes the `sort` key, so `null` means the default order. `apply` is called twice in total.

## Relationships
- The dependency graph lists no neighbors for this file.
- The file imports `useServerSort` from `@/ui/composables/use-server-sort.ts`, the only unit under test. It also imports `ref` from `vue` and `describe`, `it`, `expect` and `vi` from `vitest`. None of these are graph neighbors.

## Notes
- The tests only check `apply` call counts (once per change). They do not check what `apply` receives, so "from page 1" is not asserted here.
- A `-` prefix on a key means descending order. An unprefixed key means ascending.

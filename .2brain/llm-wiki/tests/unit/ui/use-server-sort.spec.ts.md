---
source: tests/unit/ui/use-server-sort.spec.ts
generated_at: 2026-12-14T12:48:15.390956+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`). The composable keeps a single `filters.sort` CSV string in sync with two editors, a table header and a select. Each editor re-searches from page 1 when it changes the sort.

## Key elements
- `setup(sort?)`: test helper. It creates a `ref` of filters (`{ text: 'oak' }`, plus `sort` if given) and a `vi.fn()` `apply` spy. It calls `useServerSort({ filters, apply })` and returns `filters`, `apply` and the composable's return values.
- `sortBy`: the table-header model. It is an array of `{ key, order }`, where `'-price'` becomes `{ key: 'price', order: 'desc' }`.
- `choice`: the select-value model. It is the raw CSV string, or `null` when there is no sort.
- Test cases:
  - Reading a stored CSV as both a table model and a select value.
  - Reading no sort as `[]` and `null`.
  - Writing `sortBy` stores the sort, keeps other filters, and calls `apply` once.
  - Clearing `sortBy` with `[]` deletes the `sort` key instead of storing an empty value, and calls `apply` once.
  - Writing `choice` stores the value, and `null` removes the key. Two writes produce two `apply` calls.

## Relationships
The dependency graph lists no neighbors for this file. It imports the composable under test (imported as `@/ui/composables/use-server-sort.ts`), plus `vitest` and Vue's `ref`.

## Notes
- Clearing the sort removes the `sort` key from `filters`. The tests check this with `'sort' in filters.value`, not by comparing against `undefined`.
- Each write to either editor calls `apply` exactly once.

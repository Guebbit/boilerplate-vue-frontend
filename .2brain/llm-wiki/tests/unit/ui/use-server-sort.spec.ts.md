---
source: tests/unit/ui/use-server-sort.spec.ts
generated_at: 2026-12-19T04:50:04.583941+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`, imported through the `@/ui/composables/use-server-sort.ts` alias). The composable keeps a single `filters.sort` CSV string in sync with two editors, a table header (`sortBy`) and a select (`choice`). Each editor re-searches from page 1 when it changes the sort. These tests pin down how the composable reads and writes that value.

## Key elements
- `setup(sort?)`: test helper. It builds a `ref` of filters (`{ text: 'oak' }`, plus `sort` if given) and a `vi.fn()` `apply` spy. It calls `useServerSort({ filters, apply })` and returns `filters`, `apply`, and the composable's outputs (`sortBy`, `choice`).
- Test cases:
  - **Reading:** `-price` reads as `[{ key: 'price', order: 'desc' }]` for the table and `'-price'` for the select. No sort reads as `[]` and `null`.
  - **Header write:** setting `sortBy` to `[{ key: 'title', order: 'asc' }]` stores `sort: 'title'`. The other filters (`text`) are kept, and `apply` is called once.
  - **Clearing:** setting `sortBy = []` deletes the `sort` key rather than storing an empty value. `text` is kept, and `apply` is called once.
  - **Select write:** setting `choice` to `'-price'` stores it. Setting `choice` to `null` removes `sort` (the default order). `apply` is called twice in total.

## Relationships
The graph lists no neighbors for this file. Its only dependency is the composable under test, `useServerSort`. It also uses `ref` from Vue and `vi` from Vitest.

## Notes
- The CSV convention is that a `-` prefix means descending and no prefix means ascending.
- Clearing asserts that the key is absent (`'sort' in filters.value` is `false`), not just undefined.
- `apply` is expected to fire once per write. The tests don't check which page `apply` re-searches from.

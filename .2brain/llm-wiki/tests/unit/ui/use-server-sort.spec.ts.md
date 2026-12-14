---
source: tests/unit/ui/use-server-sort.spec.ts
generated_at: 2026-12-14T09:31:47.717011+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`). The composable keeps a single `filters.sort` CSV string in sync with two kinds of editor, a table header and a select. Whenever either editor changes the sort, it triggers a re-search from page 1 through an `apply` callback.

## Key elements
- `setup(sort?)`: test helper. It builds a `ref` of filters (`{ text: 'oak', sort? }`) and a `vi.fn()` `apply` spy. It calls `useServerSort({ filters, apply })` and returns `filters`, `apply` and the composable's return values.
- `sortBy`: table-style model, an array of `{ key, order }`. It is read from and written to `filters.sort`.
- `choice`: select-style value, the raw sort string or `null`.
- Tests in `describe('useServerSort')`:
  - A stored `-price` reads as `[{ key: 'price', order: 'desc' }]` for `sortBy` and as `'-price'` for `choice`.
  - No stored sort reads as `[]` for `sortBy` and `null` for `choice`.
  - Setting `sortBy` to `[{ key: 'title', order: 'asc' }]` stores `sort: 'title'`, keeps the other filters (`text`), and calls `apply` once.
  - Setting `sortBy` to `[]` deletes the `sort` key entirely, with no empty value stored. `text` is kept and `apply` is called once.
  - Setting `choice` to `'-price'` stores it. Setting `choice` to `null` removes the key, which is treated as the default order. `apply` is called twice in total.

## Relationships
This spec has no graph neighbors. Its only import from the codebase is `useServerSort` (from `@/ui/composables/use-server-sort.ts`), the unit under test. Otherwise it relies on `vitest` and Vue's `ref`.

## Notes
- The CSV convention shown in the tests is that no prefix means ascending (`title`) and a `-` prefix means descending (`-price`).
- Clearing the sort removes the `sort` property from `filters` (`'sort' in filters.value` is `false`). It does not set it to `undefined` or an empty string.
- Each change calls `apply` exactly once.

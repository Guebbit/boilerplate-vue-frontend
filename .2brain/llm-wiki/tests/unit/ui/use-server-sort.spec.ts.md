---
source: tests/unit/ui/use-server-sort.spec.ts
generated_at: 2026-12-15T05:43:13.196002+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-server-sort.spec.ts

## Purpose
Vitest unit tests for the `useServerSort` composable (`src/ui/composables/use-server-sort.ts`). The composable keeps a single `filters.sort` CSV string behind two editors, a table header and a select. Changing the sort through either editor triggers a re-search from page 1. These tests pin down how that string is read, written and cleared.

## Key elements
- `setup(sort?)`: test helper. It builds a `ref` of filters (`{ text: 'oak' }`, plus `sort` if given) and a `vi.fn()` `apply` spy. It then calls `useServerSort({ filters, apply })` and returns `filters`, `apply` and whatever the composable returns, which includes `sortBy` and `choice`.
- Reading tests:
  - A stored `'-price'` reads as `sortBy` `[{ key: 'price', order: 'desc' }]` and as `choice` `'-price'`.
  - No sort reads as `sortBy` `[]` and `choice` `null`.
- Header write test: setting `sortBy` to `[{ key: 'title', order: 'asc' }]` stores `sort: 'title'`. The other filters (`text`) are kept, and `apply` is called once.
- Header clear test: setting `sortBy` to `[]` deletes the `sort` key instead of storing an empty value. `text` is preserved and `apply` is called once.
- Select test: setting `choice` to `'-price'` stores it. Setting `choice` to `null` removes the `sort` key, which means the default order. `apply` is called twice in total.

## Relationships
This file has no graph neighbors. It imports only `useServerSort` from the composable module (the alias `@/ui/composables/use-server-sort.ts`) and exercises it directly. Beyond that, it depends on `vitest` and Vue's `ref`.

## Notes
- Descending order is written as a `-` prefix on the key (`-price` ↔ `order: 'desc'`). Ascending has no prefix.
- Clearing the sort checks `'sort' in filters.value`, so it requires the key to be absent, not just `undefined`.
- Every write calls `apply` exactly once per change.

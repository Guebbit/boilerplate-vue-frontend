---
source: tests/unit/infrastructure/utils/sort.spec.ts
generated_at: 2026-12-19T04:43:59.418988+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. The module is the client half of the `sort` grammar. It converts between the CSV string held in a URL, Vuetify's `{ key, order }[]` sort model, and the API contract's token list. The server half is documented separately, in the backend's sorting reference.

## Key elements
- `allowed` — a fixture sort-token table, `{ a: 'price', b: '-price', c: 'title', d: '-title' }`. Each key maps to a wire value.
- `firstSortOf` — reads the first token of a CSV into `{ key, descending }`.
  - `-` marks descending, and surrounding whitespace is trimmed.
  - `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` — turns `{ key, descending }` back into a token, with a `-` prefix for descending.
- `sortByFromCsv` — turns a CSV into a one-entry Vuetify array, with `order` as `'asc'` or `'desc'`. Absent input gives `[]`.
- `csvFromSortBy` — turns a Vuetify sort array back into a token.
  - An empty array gives `undefined`.
  - A boolean `order` or a missing `order` also gives `undefined`.
- `sortTokensOf` — validates a CSV against the `allowed` table. It returns the token list only if every token is in the table.
  - Any unknown token drops the whole sort, giving `undefined`.
  - Absent or blank input (`undefined`, `' , '`) also gives `undefined`.
- `sortFieldsOf` — lists each field once, without the `-` twin (`['price', 'title']`).

## Relationships
It imports only from `src/infrastructure/utils/sort.ts` (the `@/infrastructure/utils/sort.ts` alias), plus `describe`, `it` and `expect` from `vitest`. It has no graph neighbors.

## Notes
- `sortTokensOf` is all-or-nothing by design. A sort with any unknown token (for example `password`) is discarded, so the client never sends a value the API would refuse.
- Only the first token of a CSV is used for the table model, and the Vuetify model holds a single entry.
- The `describe('the table model')` block covers both `sortByFromCsv` and `csvFromSortBy`.

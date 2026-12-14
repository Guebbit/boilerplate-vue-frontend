---
source: tests/unit/infrastructure/utils/sort.spec.ts
generated_at: 2026-12-14T09:10:27.030623+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. They cover the client half of the `sort` grammar: the CSV string held in a URL, Vuetify's `{ key, order }[]` table model, and the contract's allowed token list. The file's header comment says the server half is documented in a separate backend repository's sorting reference.

## Key elements
- `allowed`: a fixture sort-token table (`a: 'price'`, `b: '-price'`, `c: 'title'`, `d: '-title'`) used as the contract in the token tests.
- `firstSortOf` tests: parse the first token of a CSV into `{ key, descending }`. A `-` prefix means descending, and surrounding whitespace is trimmed. `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` tests: turn `{ key, descending }` back into a token, with `-` for descending.
- "table model" tests:
  - `sortByFromCsv` turns a CSV into one Vuetify entry (`order: 'desc'` or `'asc'`), or `[]` when there is no sort.
  - `csvFromSortBy` is the reverse, and returns `undefined` for an empty list.
  - A boolean `order`, or a missing `order`, is not read as a direction and gives `undefined`.
- `sortTokensOf` tests: keep a CSV only if every token is in the allowed table (`'-price,title'` gives `['-price', 'title']`). One unknown token (e.g. `password`) drops the whole sort and returns `undefined`. Absent or blank input (`undefined`, `' , '`) also returns `undefined`.
- `sortFieldsOf` tests: list each field once, without the `-` twin (`['price', 'title']`).

## Relationships
It has no graph neighbors. It imports `csvFromSortBy`, `firstSortOf`, `sortByFromCsv`, `sortFieldsOf`, `sortToken` and `sortTokensOf` from `@/infrastructure/utils/sort.ts` (the `@` alias resolves to `src`), which is the only module under test.

## Notes
- `sortTokensOf` is all-or-nothing by design. The test names say this avoids sending a sort the API would refuse.
- Only the first sort key is exercised for the Vuetify model: `sortByFromCsv` is tested with single-token CSVs and returns one entry.

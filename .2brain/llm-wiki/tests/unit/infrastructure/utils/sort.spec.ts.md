---
source: tests/unit/infrastructure/utils/sort.spec.ts
generated_at: 2026-12-15T05:36:27.836040+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. These helpers translate between the CSV sort string held in a URL, Vuetify's `{ key, order }[]` sort model, and the token list an API contract allows. The file's header comment notes that the server half of the grammar is documented separately in the backend's sorting reference.

## Key elements
- `allowed` — test fixture, a token table `{ a: 'price', b: '-price', c: 'title', d: '-title' }` that maps keys to wire values.
- `firstSortOf` — tests that it reads the first token of a CSV into `{ key, descending }`:
  - A `-` prefix means descending.
  - Surrounding whitespace is trimmed.
  - `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` — tests that it spells a descending sort with a `-` prefix and an ascending sort without one.
- Table model (`sortByFromCsv`, `csvFromSortBy`):
  - A CSV becomes one Vuetify entry with `order` of `'asc'` or `'desc'`, and no CSV becomes `[]`.
  - A Vuetify sort model becomes a token again, and an empty model becomes `undefined`.
  - A boolean `order`, or a missing `order`, is not read as a direction, so the result is `undefined`.
- `sortTokensOf` — tests the contract check against `allowed`:
  - It returns the token list when every token is allowed.
  - It returns `undefined` for the whole sort if any token is unknown, such as `password` or `nope`.
  - It returns `undefined` for an absent or blank input.
- `sortFieldsOf` — tests that it lists each field once, without the `-` twin (`['price', 'title']`).

## Relationships
No dependency-graph neighbors. The file's only import is the module under test, `src/infrastructure/utils/sort.ts` (imported via the `@/` alias), plus `describe`, `it` and `expect` from `vitest`.

## Notes
- An unknown token drops the entire sort instead of filtering it. The test name says this avoids sending the API something it would refuse.
- Only the first token of a multi-token CSV is read by `firstSortOf`. Multi-token handling is covered by `sortTokensOf`.
- The tests mostly use `it.each` tables for input and expected-output pairs.

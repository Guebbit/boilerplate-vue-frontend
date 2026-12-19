---
source: tests/unit/infrastructure/utils/sort.spec.ts
generated_at: 2026-12-19T06:41:21.361538+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. These helpers translate between a URL's CSV sort string, Vuetify's `{ key, order }[]` sort model, and the API contract's list of allowed sort tokens. The file's header comment says the server half of the grammar is documented in a separate backend reference (`sorting.md`).

## Key elements
- `allowed` — a fixture token table (`{ a: 'price', b: '-price', c: 'title', d: '-title' }`) used by the contract-related tests.
- `firstSortOf` — the first token of a CSV becomes `{ key, descending }`. A leading `-` means descending, and surrounding whitespace is trimmed. `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` — turns `{ key, descending }` back into a token, using a `-` prefix for descending.
- `sortByFromCsv` — turns a CSV into a one-entry Vuetify array with `order: 'asc' | 'desc'`. Absent input gives `[]`.
- `csvFromSortBy` — turns a Vuetify sort array back into a token. An empty array gives `undefined`. A boolean or missing `order` is not treated as a direction and also gives `undefined`.
- `sortTokensOf` — takes a CSV and a token table. It returns the token list only if every token is one the table names. If any token is unknown (for example `password`), or the input is absent or blank, it returns `undefined`, so the client never sends a sort the API would refuse.
- `sortFieldsOf` — lists each field once, without the `-` variant (`['price', 'title']`).

## Relationships
It has no graph neighbors. It imports only `vitest` and the module under test, `src/infrastructure/utils/sort.ts` (imported via the `@/` alias).

## Notes
- The tests cover only the first token of a CSV for the table model. `-price,title` is checked only through `firstSortOf` and `sortTokensOf`.
- `sortTokensOf` rejects the entire sort if any one token is unknown. It does not filter out the bad tokens.

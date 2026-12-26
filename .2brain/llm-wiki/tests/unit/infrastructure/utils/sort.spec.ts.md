---
source: tests/unit/infrastructure/utils/sort.spec.ts
source_sha256: 10e53e158f783bd7059a0be0af4d071f739a617203966cfc1267e43b51009554
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:25.943532+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. They cover converting between the CSV sort string held in a URL, Vuetify's `{ key, order }[]` sort model, and the contract's allowed sort tokens. The file's header comment describes this as the client half of the `sort` grammar, with the server half documented in the backend's sorting reference.

## Key elements
- `allowed` — fixture token table `{ a: 'price', b: '-price', c: 'title', d: '-title' }` mapping keys to wire values.
- `firstSortOf` tests — reads the first token of a CSV into `{ key, descending }`. Examples:
  - `'-price,title'` gives `{ key: 'price', descending: true }`.
  - `' title '` is trimmed.
  - `undefined`, `''`, `'-'` and `',price'` give `undefined`.
- `sortToken` tests — turns `{ key, descending }` into a token, with a `-` prefix when descending.
- "the table model" tests:
  - `sortByFromCsv` maps `-price` to `[{ key: 'price', order: 'desc' }]`, and `undefined` to `[]`.
  - `csvFromSortBy` maps Vuetify entries back to a token. An empty list gives `undefined`.
  - A boolean or missing `order` is not read as a direction, so the result is `undefined`.
- `sortTokensOf` tests:
  - Returns the token list when every token is in the allowed table, e.g. `['-price', 'title']`.
  - Returns `undefined` for the whole sort if any token is unknown (`-price,password`, `nope`), so nothing the API would refuse is sent.
  - Returns `undefined` for an absent or blank sort (`undefined`, `' , '`).
- `sortFieldsOf` tests — lists each field once, without the `-` twin: `['price', 'title']`.

## Relationships
The only dependency is the module under test, `src/infrastructure/utils/sort.ts` (imported as `@/infrastructure/utils/sort.ts`), which exports `csvFromSortBy`, `firstSortOf`, `sortByFromCsv`, `sortFieldsOf`, `sortToken` and `sortTokensOf`. No graph neighbors are listed.

## Notes
- Invalid input is handled by dropping the sort, not by throwing or filtering out single tokens. `sortTokensOf` returns `undefined` if any token is unknown.
- Whitespace is trimmed, and empty tokens count as no sort.
- The tests pin only the client behavior. Any parity with the backend is not tested here.

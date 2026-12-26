---
source: tests/unit/infrastructure/utils/sort.spec.ts
source_sha256: 10e53e158f783bd7059a0be0af4d071f739a617203966cfc1267e43b51009554
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:43.759563+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in `src/infrastructure/utils/sort.ts`. They cover the client half of the `sort` grammar, which converts between the CSV held in a URL, Vuetify's `{ key, order }[]` sort model, and the token list allowed by the API contract. The header comment says the server half is documented in a separate backend reference doc, which is outside this repository.

## Key elements
- `allowed`: a fixture sort-token table, `{ a: 'price', b: '-price', c: 'title', d: '-title' }`, mapping keys to wire values.
- `firstSortOf` tests: read the first token of a CSV into `{ key, descending }`.
  - `-` marks descending.
  - Whitespace is trimmed.
  - `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` tests: spell descending as a `-` prefix and ascending as the bare key.
- "the table model" tests:
  - `sortByFromCsv` returns one Vuetify entry (`order: 'desc'` or `'asc'`), or `[]` when there is no sort.
  - `csvFromSortBy` turns a header-click entry back into a token, and an empty list into `undefined`.
  - A boolean or missing `order` is not read as a direction, so the result is `undefined`.
- `sortTokensOf` tests:
  - Return the token list when every token is in the allowed table.
  - Return `undefined` for the whole sort if any token is unknown, for example `password` or `nope`. The point is not to send what the API would refuse.
  - Return `undefined` for absent or blank input (`undefined`, `' , '`).
- `sortFieldsOf` tests: list each field once, without its `-` twin (`['price', 'title']`).

## Relationships
The file has no graph neighbors. Its only import is the module under test, `src/infrastructure/utils/sort.ts` (imported as `@/infrastructure/utils/sort.ts`), from which it pulls `csvFromSortBy`, `firstSortOf`, `sortByFromCsv`, `sortFieldsOf`, `sortToken` and `sortTokensOf`.

## Notes
- Validation is all-or-nothing: one unknown token drops the entire sort instead of filtering it.
- Only the first token matters for `firstSortOf`; later tokens in the CSV are ignored.

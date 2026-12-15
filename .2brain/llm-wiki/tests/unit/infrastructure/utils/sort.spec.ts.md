---
source: tests/unit/infrastructure/utils/sort.spec.ts
generated_at: 2026-12-14T12:25:51.324499+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/sort.spec.ts

## Purpose
Vitest unit tests for the client-side `sort` helpers in the infrastructure utils `sort.ts` module (imported as `@/infrastructure/utils/sort.ts`). The helpers convert between the three forms a sort takes: the CSV string held in a URL, Vuetify's `{ key, order }[]` table model, and the contract's list of allowed tokens. The file's header comment describes it as the client half of the `sort` grammar, with the server half documented in a separate backend reference doc.

## Key elements
- `allowed` — fixture token table `{ a: 'price', b: '-price', c: 'title', d: '-title' }`. Keys map to wire values.
- `firstSortOf` tests — parse the first CSV token into `{ key, descending }`. The tests cover these cases:
  - A `-` prefix means descending.
  - Only the first token is used.
  - Surrounding whitespace is trimmed.
  - `undefined`, `''`, `'-'` and `',price'` all give `undefined`.
- `sortToken` tests — turn `{ key, descending }` back into a token, with `-` for descending.
- "the table model" tests:
  - `sortByFromCsv` returns one Vuetify entry (`order: 'desc'` or `'asc'`), or `[]` when there is no sort.
  - `csvFromSortBy` is the reverse. It returns `undefined` for an empty list, and also for a boolean or missing `order`.
- `sortTokensOf` tests — validate a CSV against the `allowed` table:
  - Valid input gives `['-price', 'title']`.
  - If any token is unknown (e.g. `password`, `nope`), the whole sort is dropped (`undefined`), so nothing the API would refuse gets sent.
  - Absent or blank input (`undefined`, `' , '`) gives `undefined`.
- `sortFieldsOf` tests — list each field once, without the `-` twin: `['price', 'title']`.

## Relationships
This file has no neighbors in the dependency graph. It imports `describe`, `it` and `expect` from `vitest`, and the functions under test from the `sort.ts` module mentioned above.

## Notes
- Rejection is all-or-nothing. One unrecognized token invalidates the entire sort, rather than being filtered out.
- A Vuetify `order` of `true` or a missing `order` is not treated as a direction.

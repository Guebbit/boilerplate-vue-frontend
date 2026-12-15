---
source: src/infrastructure/utils/sort.ts
source_sha256: 28a6d33da223d983b1182d8aef245890558c9bff00f80a08a0987c37a755acd0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:03:09.821152+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/sort.ts

## Purpose
Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It exists so every list page shares one interpretation of the grammar.

## Key elements
- `SortByModel` — type for Vuetify's `v-data-table` `sort-by` model: `{ key; order?: boolean | 'asc' | 'desc' }[]`.
- `SingleSort` — `{ key, descending }`: the single sort the UI can express. The server accepts up to three, but the UI drives one, so a header click replaces the sort rather than stacking.
- `firstSortOf(csv)` — parses the first token of a sort CSV into a `SingleSort`. Returns `undefined` for undefined, empty, or bare `-` input.
- `sortToken(sort)` — formats a `SingleSort` as a wire token (`price` or `-price`).
- `sortByFromCsv(csv)` — converts a stored CSV into a one-entry Vuetify sort model, or `[]` if none.
- `csvFromSortBy(sortBy)` — converts a header click into the stored token. Only the first entry counts, and only `'asc'`/`'desc'` count as a direction. Absent, `true`, or `false` orders yield `undefined` (sort cleared).
- `sortTokensOf(csv, allowed)` — validates every CSV token against the values of a contract enum object (e.g. `ProductSortItem`). Returns the typed token array, or `undefined` if there are no tokens or any is invalid.
- `sortFieldsOf(allowed)` — derives the unique bare field names from an enum object's values by stripping a leading `-`.

## Relationships
No graph neighbors. The file has no imports and is self-contained. Its doc comments say it is shared by list pages and take the contract's generated enum objects as arguments.

## Notes
- `sortTokensOf` is all-or-nothing, so a hand-edited URL with any invalid token yields `undefined` and never reaches the API (avoiding a 422).
- `firstSortOf` and `csvFromSortBy` ignore everything after the first sort entry.
- Tokens are trimmed. `sortTokensOf` drops empty segments before validating.

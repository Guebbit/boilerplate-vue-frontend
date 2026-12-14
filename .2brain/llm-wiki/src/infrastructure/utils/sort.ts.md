---
source: src/infrastructure/utils/sort.ts
source_sha256: 28a6d33da223d983b1182d8aef245890558c9bff00f80a08a0987c37a755acd0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:15:01.432069+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/sort.ts

## Purpose
Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It gives every list page one shared reading of the grammar.

## Key elements
- `SortByModel` — type for Vuetify's `v-data-table` `sort-by` model: `{ key: string; order?: boolean | 'asc' | 'desc' }[]`.
- `SingleSort` — `{ key, descending }`: the one sort the UI drives (the server accepts up to three, but a header click replaces the sort rather than stacking).
- `firstSortOf(csv)` — parses the first CSV token into a `SingleSort`. Returns `undefined` for an empty, missing, or bare `-` token.
- `sortToken(sort)` — formats a `SingleSort` as `price` or `-price`.
- `sortByFromCsv(csv)` — CSV to a one-entry Vuetify sort (`'asc'`/`'desc'`), or `[]` if none.
- `csvFromSortBy(sortBy)` — Vuetify sort state to a wire token. Only the first entry counts, and only `'asc'`/`'desc'` count as a direction. Otherwise it returns `undefined` (sort cleared).
- `sortTokensOf(csv, allowed)` — validates every token against the values of a contract enum object (e.g. `ProductSortItem`). Returns the typed token array, or `undefined` if the CSV is empty or any token is invalid. This keeps hand-edited URLs from reaching the API and getting a 422.
- `sortFieldsOf(allowed)` — bare field names from the enum's values (leading `-` stripped), deduplicated.

## Relationships
No graph neighbors. The file has no imports and is self-contained. Its doc comments say it is used by list pages, Vuetify tables, and generated contract enums such as `ProductSortItem`, but none of these are linked in the graph.

## Notes
- `firstSortOf` and the CSV-to-Vuetify direction read only the first token. Extra tokens are ignored there.
- `sortTokensOf` is all-or-nothing: one invalid token makes the whole result `undefined`. It trims tokens and drops empty ones.
- Vuetify `order` values `true`, `false`, or absent are treated as unsorted by `csvFromSortBy`.

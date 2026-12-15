---
source: tests/unit/ui/use-list-url-state.spec.ts
source_sha256: b5543365e77acd0c30e3dd1b027561d24290cb761e86ce575977eb3df2a00242
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:47:31.341807+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-list-url-state.spec.ts

## Purpose
Unit tests for the `useListUrlState` and `useListSearch` composables, which keep a list page's filters, page number and page size in the URL and provide the shared search and reset handlers. The tests run against a real `vue-router` using `createMemoryHistory`, so the query they check is the one a real navigation would carry. Plain refs stand in for a store's `filters`, `pageCurrent` and page size.

## Key elements
- **`TestFilters`**: a synthetic filters interface with one field of each supported kind (`text` string, `minPrice` number, `active` boolean, `status` string).
- **`mountList(query, stored)`**: the main helper. It creates fresh refs and a memory-history router, then pushes the route to `query`. It then mounts a host component that wires `useListUrlState` (params: `text: 'string'`, `minPrice: 'number'`, `active: 'boolean'`, `status: ['pending','paid']`) and `useListSearch` (with `onApplied: sync`). It resolves to `{ wrapper, router, filters, page, pageSize, search }`.
- **`mountTwoLists(query)`**: mounts two `useListUrlState` instances on one host, with prefixes `one` and `two`.
- **`describe('parseUrlParameter')`**: a table-driven check of parsing for `string`, `number` and `boolean`, where invalid or empty input gives `undefined`. A closed-set kind accepts only listed members.
- **`describe('useListUrlState — the load')`**: covers three cases.
  - A URL with no matching parameters leaves the store untouched.
  - A deep link replaces the filters, page and page size.
  - Invalid values (`minPrice: 'lots'`, `status: 'hacked'`, `page: '-2'`) are dropped.
- **`describe('useListUrlState — sync')`**: checks what gets written to the URL.
  - Only filters holding a value are written. `0` and `false` count as values and are written as `'0'` and `'false'`.
  - A page past the first is written.
  - A page change is written without calling `sync`.
  - A page size is written only when it differs from the starting size.
  - Query keys the page doesn't own (e.g. `utm`) are kept.
- **`describe('useListUrlState — prefix')`**: each list reads only its own prefixed keys (`one-text`, `two-page`). Writing one list's keys keeps the other list's keys.
- **`describe('useListSearch')`**:
  - `handleSearch` resets the page to 1, syncs the URL, then calls `search()` with no arguments.
  - `handleReset` clears the filters, resets the page to 1 and calls `search(true)`, which forces a fetch past the cache.
- **`refusedAtCompileTime`**: a function that is never called. It uses `@ts-expect-error` lines to prove that the compiler rejects some uses. A test that only asserts the function is a function keeps it in the file.

## Relationships
- This file has no graph neighbors, so it has no tracked dependency-graph links to other repo files.
- It tests `parseUrlParameter`, `useListUrlState` and `useListSearch`, which it imports through the `@/ui/composables/` alias. Those modules are not graph neighbors.
- It uses `vue-router`, `@vue/test-utils` and `vitest` as test infrastructure.

## Notes
- Several assertions use `vi.waitFor`, because the URL write happens through an asynchronous router navigation.
- The compile-time checks assert three things:
  - A `never`-typed field still accepts a closed set of values.
  - `useListSearch` refuses a filters type with a required field, because clearing to `{}` would not satisfy it.
  - A param kind that disagrees with the field type (a number field declared as `'boolean'`) is refused.
- The file fails type-checking if any `@ts-expect-error` stops being an error.
- The JSDoc block above the `'reads each list from its own prefixed keys only'` test describes `mountTwoLists`. It sits in the wrong place.

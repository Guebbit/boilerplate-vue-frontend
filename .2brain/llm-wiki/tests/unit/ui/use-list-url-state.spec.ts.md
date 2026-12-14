---
source: tests/unit/ui/use-list-url-state.spec.ts
source_sha256: b5543365e77acd0c30e3dd1b027561d24290cb761e86ce575977eb3df2a00242
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:31:08.301863+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-list-url-state.spec.ts

## Purpose
Vitest unit tests for the `useListUrlState` and `useListSearch` composables, plus the `parseUrlParameter` helper. A list page's filters and page number are kept in the URL, and the tests check that the URL and the store state stay in step. They run against a real `vue-router` using `createMemoryHistory`, so the query that gets written is the one a real navigation would carry.

## Key elements
- `TestFilters`: a synthetic filters shape with one field of each supported kind (`text` as string, `minPrice` as number, `active` as boolean, `status` as a closed set).
- `mountList(query, stored)`: builds a host component that wires both composables to fresh refs (`filters`, `page`, `pageSize`) and a `vi.fn` search. It pushes the router to `query` first, then mounts. It returns `{ wrapper, router, filters, page, pageSize, search }`.
- `mountTwoLists(query)`: mounts two lists on the same URL, with prefixes `one` and `two`.
- `describe('parseUrlParameter')`: a table of cases.
  - Strings: an empty string reads as `undefined`.
  - Numbers: non-numeric input and an empty string read as `undefined`.
  - Booleans: only `'true'` and `'false'` are accepted.
  - Closed sets: only a listed member is accepted.
- `describe('useListUrlState — the load')`:
  - A URL with no recognised parameters leaves the store alone.
  - A deep link replaces the filters, `page` and `pageSize`.
  - Invalid values (`minPrice: 'lots'`, `status: 'hacked'`, `page: '-2'`) are dropped.
- `describe('useListUrlState — sync')`:
  - `sync` writes only the filters that hold a value, and `page` only when it is past the first page. `0` and `false` are still written.
  - A page change is written to the URL without calling `sync`.
  - `pageSize` is written only when it differs from its initial value.
  - Query keys the page doesn't own, such as `utm`, are preserved.
- `describe('useListUrlState — prefix')`: each list reads and writes only its own prefixed keys (`one-text`, `two-page`), and leaves the other list's keys in place.
- `describe('useListSearch')`:
  - `handleSearch` resets to page 1, syncs the URL, then searches.
  - `handleReset` clears the filters, resets to page 1 and calls `search(true)` to force a fetch past the cache.
- `refusedAtCompileTime` plus a wrapper test: the `@ts-expect-error` lines assert that three typing mistakes fail to compile.
  - A required filter field passed to `useListSearch`.
  - A `params` kind that disagrees with the field's type.
  - A `never`-typed field is still allowed a closed set.

## Relationships
This file has no graph neighbors. It is a standalone spec that imports `parseUrlParameter`, `useListUrlState` and `useListSearch` from the app's UI composables (via the `@/ui/composables/` alias) and exercises them against real `vue`, `vue-router` and `@vue/test-utils` rather than mocks. `useListSearch` is given `onApplied: sync`, so applying a search or reset writes the URL.

## Notes
- `refusedAtCompileTime` is never called. Its checks run at type-check time, so the file fails type-checking if a `@ts-expect-error` line stops being an error. The only runtime assertion is that it is a function.
- Most tests return promises and use `vi.waitFor` to wait for the router's asynchronous query updates.
- A JSDoc block describing `mountTwoLists` sits above the `describe('useListUrlState — prefix')` block rather than above the helper itself.

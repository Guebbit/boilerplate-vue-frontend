---
source: src/ui/composables/use-list-search.ts
source_sha256: 724fc8b851fac4e4f7bdf3da5e4611ca1a0c648600b803e83e298f5abcb2417b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:27:12.139250+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-search.ts

## Purpose
Provides the two handlers every filtered list page needs: apply the current filters starting from page 1, and clear all filters. It replaces four-line blocks that five list pages each carried separately.

## Key elements
- `useListSearch(options)`: generic over `TFilters extends object`. It returns `{ handleSearch, handleReset }`.
- `ListSearchOptions<TFilters>`: what a page passes in.
  - `filters`: the store's live filters ref. Its fields must all be optional (`AllOptional`), so that `{}` is a valid `TFilters`.
  - `page`: the store's 1-based current page ref.
  - `search(force?)`: the store's search trigger. `true` forces a fetch past the cache.
  - `onApplied?`: an optional callback that runs after filters or page change and before the search. The doc comment says pages use it to keep their URL in step (`useListUrlState().sync`).
- `ListSearchHandlers`: the returned shape.
  - `handleSearch`: sets `page` to 1, calls `onApplied`, then calls `search()`.
  - `handleReset`: sets `filters.value = {}` and `page` to 1, calls `onApplied`, then calls `search(true)`. This forces a reload from the API.
- Both handlers return the promise from `search`.

## Relationships
No graph neighbors. The refs and the search function come from the calling page, which gets them from its store.

## Notes
- `handleSearch` does not force a fetch, so the store's cache can still apply. `handleReset` always forces one.
- `handleReset` re-types `options.filters` as `Ref<Partial<TFilters>>` before writing `{}`. This keeps the write type-checked, and it relies on the `AllOptional` constraint.
- The function holds no state of its own. It is a plain factory that returns an object of closures.

---
source: src/ui/composables/use-list-search.ts
source_sha256: 724fc8b851fac4e4f7bdf3da5e4611ca1a0c648600b803e83e298f5abcb2417b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:30:01.145618+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-list-search.ts

## Purpose
Provides the two handlers every filtered list page needs: apply the current filters (restarting from page 1) and clear all filters. It exists so the five list pages that each carried the same few lines share one implementation.

## Key elements
- `useListSearch(options)`: generic factory (`TFilters extends object`) that returns `{ handleSearch, handleReset }`.
- `ListSearchOptions<TFilters>`: input contract.
  - `filters`: the store's live filters ref, typed `Ref<TFilters> & Ref<AllOptional<TFilters>>`.
  - `page`: the store's 1-based current page ref.
  - `search(force?)`: the store's search trigger. `true` forces a fetch past the cache.
  - `onApplied?`: optional hook called after filters/page change and before the search, e.g. to sync the URL via `useListUrlState().sync`.
- `ListSearchHandlers`: the return type.
  - `handleSearch`: sets `page` to 1, calls `onApplied`, then calls `search()`.
  - `handleReset`: sets `filters` to `{}`, sets `page` to 1, calls `onApplied`, then calls `search(true)`.

## Relationships
No graph neighbors. The file is self-contained: consuming list pages pass in their store's refs and search function.

## Notes
- `handleSearch` runs a normal search, which may use the cache. `handleReset` always forces a fetch.
- `TFilters` must have all-optional fields, enforced through the `AllOptional` intersection on `filters`, because reset writes `{}`.
- Inside `handleReset`, the filters ref is re-typed as `Ref<Partial<TFilters>>` so the `{}` assignment is type-checked.
- Both handlers return the promise from `search`, so callers can await the page load.

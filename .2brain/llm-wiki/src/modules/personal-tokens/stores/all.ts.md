---
source: src/modules/personal-tokens/stores/all.ts
source_sha256: e301b3fef5c0f846a375542c6f710822dae04ff65be89e3ec6761ad27a21a3ab
context_sha256: e732ca1cad28c83dbf407e223d90449b3095735660cfaa4a951878f7e41537ea
generated_at: 2026-12-29T06:08:56.036216+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/stores/all.ts

## Purpose
Pinia store for the staff view of everyone's personal tokens. It wraps a single search-only `useStructureCrudApi` instance, filtered by a token's public name or its owner. It also provides the staff-level revoke action.

## Key elements
- `AllPersonalTokenFilters`: the search criteria interface.
  - `credential`: the token's public name (`pat_` plus 8 characters, as spelled in the audit trail).
  - `owner`: the owner's account id.
  - `sort`: the sort order as one CSV string.
- `useAllPersonalTokensStore`: the Pinia store, with id `personal-tokens-all`.
  - Its `search` calls `listAllPersonalTokens` with page, page size, `credential`, `owner` and `sort`. Empty `credential` and `owner` values become `undefined`. `sort` goes through `sortTokensOf(..., PersonalTokenSortItem)`. The result is mapped to `{ items, totalItems }` using `response.meta.totalItems`.
  - The query config uses `resourceKey: 'personal-tokens-all'`, the shared `queryClient`, and `staleTime: 0`.
  - `revokeToken(id)` runs `revokePersonalTokenAsStaff(id)` through `fetchAny`. The endpoint answers 204, so on success it patches the cached row by hand with `editRecord`. The patch sets `revokedAt` to now, sets `status: 'revoked'`, and sets `actions.revoke: false`. The third argument to `editRecord` is `false`.
  - The store exposes `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems`, `pageItemList`, `isPlaceholder`, `watchAllPersonalTokensSearch` (the toolkit's `watchList`) and `revokeToken`.

## Relationships
- `views/PersonalTokensAll.vue` is the staff list view that consumes this store.
- `tests/store.spec.ts` and `tests/all-view.spec.ts` cover the store and the view.
- `index.ts` is the module entry that groups the module's exports.
- It depends on `@guebbit/vue-toolkit` (`useStructureCrudApi`), `@/infrastructure/query-client.ts`, `@/infrastructure/utils/sort.ts`, the `@api` list and revoke calls, and the `PersonalToken` type from `@types`.

## Notes
- `staleTime` is `0` rather than the toolkit's one-hour default. Tokens are also created and revoked through the own-list store, which never writes to this store's pages, so cached data here could go stale.
- The revoke patches the row and never inserts one. The code points to the own store's `revokeToken` for the reasoning.

---
source: src/modules/api-keys/store.ts
source_sha256: b3bf6eb098a68b09d9a758f09a67fe9a1741a04d6cc036bf1190150fc3a7f406
context_sha256: 572897858530c0938d3a2852b5cd7b2ce6b0e1528ab23aaf655682bbce06a017
generated_at: 2026-12-29T06:02:22.721040+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/store.ts

## Purpose
Pinia store (`api-keys`) for machine-to-machine credentials. It wraps one `useStructureCrudApi` instance for search/list, plus two hand-written actions, mint and revoke, that don't fit the generic CRUD shape. Minting is hand-written so the one-time plaintext `secret` never gets cached in store state.

## Key elements
- `ApiKeyFilters`: search criteria type. It holds only `sort?: string`, a CSV sort string in the form a URL holds.
- `useApiKeysStore`: the Pinia store, defined with `defineStore('api-keys', ...)`.
- `maxExpiresAt`: a ref set from each list response's `maxExpiresAt`. It is undefined until the list loads, and the server's 422 is the real guard.
- `useStructureCrudApi` instance: search-only. Its `search` calls `listApiKeys` with `page`, `pageSize` and `sort` (via `sortTokensOf(..., ApiKeySortItem)`), then returns `{ items, totalItems }`. It uses `resourceKey: 'api-keys'`, the shared `queryClient` and `staleTime: 0`.
- `mintCredential(data)`: calls `createApiKey` through `fetchAny`, so the call itself is uncached. Inside that call it strips `secret` and caches the remaining fields with `editApiKeyRecord`. It sets `status: 'active'` and `actions.revoke` from `useSessionStore().can('delete', 'ApiKey')`. It returns the full response, secret included, so the caller can show the reveal modal.
- `revokeCredential(id)`: calls `revokeApiKey` through `fetchAny`. The API returns 204 with no body, so it patches the cached row by hand with `revokedAt` set to the current time, `status: 'revoked'` and `actions.revoke: false`.
- Exposed state and actions:
  - `apiKeys` and `apiKeysList`
  - `addApiKeyRecord`
  - `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems`, `pageItemList` and `isPlaceholder`
  - `watchApiKeysSearch`

## Relationships
- `index.ts`: the module entry point in the same folder as this store.
- `views/ApiKeysList.vue` and `views/ApiKeyCreate.vue`: the screens that use the store. The list screen reads the list and revokes keys. The create screen mints keys and shows the one-time secret.
- `tests/store.spec.ts`, `tests/api-key-create-view.spec.ts` and `tests/api-keys-list-after-mint.spec.ts`: tests covering the store and the views that use it.
- External dependencies:
  - `@api` (`listApiKeys`, `createApiKey`, `revokeApiKey`, `ApiKeySortItem`)
  - `@/infrastructure/session.ts` (permission check)
  - `@/infrastructure/query-client.ts`
  - `@/infrastructure/utils/sort.ts`
  - `@guebbit/vue-toolkit`

## Notes
- The scrub-and-cache step sits inside the callback passed to `fetchAny`, not in a `.then` on its result. `fetchAny` widens its return type to `| undefined`, and the callback is the place where the response is known to exist.
- `staleTime: 0` is deliberate. A mint writes one record and no page, so a cached page would keep missing the new key.
- In `revokeCredential`, the trailing `false` (the `create` argument) is load-bearing. `editRecord` defaults to `create: true` and would otherwise insert a ghost record holding only `revokedAt` if the id wasn't cached.
- The mint response has no status or `actions`, so both are filled in locally. The next list read replaces the row with the server's version.
- The store has no `list`, `get`, `update`, `create` or `remove` from the generic API. The screens only read the list, nothing updates a key, and create and remove need the hand-written handling above.
- Callers of `mintCredential` must not persist the returned `secret` beyond the reveal modal.
- This follows the same pattern as `createSubscription` in `webhooks/store.ts`.

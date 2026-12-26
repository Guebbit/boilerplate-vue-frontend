---
source: src/modules/api-keys/store.ts
source_sha256: 384c0c8b1b46d0528ea400184435405e14a5a28c37458ffa8a53f24ae383b58e
context_sha256: 319a8f0f8c3112720f8c9fe69e6a71458b2062f636886b8cc201d1b1a53d65ea
generated_at: 2026-12-24T23:38:11.626908+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/store.ts

## Purpose
Pinia store (`api-keys`) for machine-to-machine credentials. It wraps one `useStructureCrudApi` instance configured for search only, and adds two hand-written actions, `mintCredential` and `revokeCredential`. The generic create and remove paths are skipped on purpose. Minting returns a plaintext secret that must not end up in store state.

## Key elements
- **`useApiKeysStore`**: the Pinia store, defined with `defineStore('api-keys', …)`.
- **`ApiKeyFilters`**: search criteria type. It holds only `sort?: string`, a CSV of sort tokens, because pagination is handled separately.
- **`maxExpiresAt`**: a `ref<string>` set from `response.maxExpiresAt` on each list response. It is undefined until the list has loaded. The server's 422 is the real guard.
- **Search function**: calls `listApiKeys` with `page`, `pageSize` and `sort` (via `sortTokensOf(..., ApiKeySortItem)`). It returns `{ items, totalItems }` from `meta.totalItems`.
- **`mintCredential(data)`**: calls `createApiKey` inside `fetchAny`, so nothing is cached automatically. The `secret` is stripped from the response. The remaining fields are cached with `editRecord` as `status: 'active'` and `actions.revoke` taken from `useSessionStore().can('delete', 'ApiKey')`. The full response, secret included, is returned so the caller can show the one-time reveal.
- **`revokeCredential(id)`**: calls `revokeApiKey` through `fetchAny`. The endpoint returns 204 with no body. The cached row is then patched with `revokedAt` set to now, `status: 'revoked'` and `actions.revoke: false`.
- **Exports from the store**: `apiKeys`, `apiKeysList`, `maxExpiresAt`, `addApiKeyRecord`, `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `pageItemList`, `watchApiKeysSearch`, `mintCredential` and `revokeCredential`.

## Relationships
- Depends on `useStructureCrudApi` from `@guebbit/vue-toolkit`, plus `queryClient`, `useSessionStore`, `sortTokensOf`, and the `@api` functions `listApiKeys`, `createApiKey` and `revokeApiKey`.
- The neighbors `src/modules/api-keys/views/ApiKeysList.vue` and `src/modules/api-keys/views/ApiKeyCreate.vue` are the likely consumers. This is inferred from the module layout, since the file does not show them. The code comments say the create view shows the one-time reveal modal from the `mintCredential` result.
- `src/modules/api-keys/index.ts` is a module neighbor. `src/modules/api-keys/tests/store.spec.ts` and `src/modules/api-keys/tests/api-key-create-view.spec.ts` are the test neighbors.

## Notes
- The store only caches the secret-free fields. Callers must not persist the returned `secret` anywhere beyond the reveal modal.
- The scrub-and-cache step runs inside the callback passed to `fetchAny`, not in a `.then` on its result. `fetchAny` widens its return type to `| undefined`. The comments say a cancelled read can only happen on a `dependsOn` change or `resetAll`, and this store has neither.
- In `revokeCredential`, the trailing `false` argument to `editRecord` is required. `editRecord` defaults to `create: true`, so without it a ghost record holding only `revokedAt` would be inserted if the id were not cached.
- The `revokedAt` timestamp is generated locally. The comments say this is acceptable because revocation takes effect immediately on the server.
- The store has no `list`, `get`, `update`, `create` or `remove` actions. The screens never read a single key, and nothing updates one.
- `src/modules/webhooks/store.ts`'s `createSubscription` is cited as following the same reasoning for hand-written creation.

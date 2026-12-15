---
source: src/modules/api-keys/store.ts
source_sha256: 817fd890afad6905a4e7c1d321352db8a8a91381523ae80230358a1903b78c03
context_sha256: 319a8f0f8c3112720f8c9fe69e6a71458b2062f636886b8cc201d1b1a53d65ea
generated_at: 2026-12-14T10:39:05.878794+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/store.ts

## Purpose
Pinia store (`useApiKeysStore`, id `'api-keys'`) for machine-to-machine credentials. It wraps a search-only `useStructureCrudApi` instance and adds two hand-written actions, `mintCredential` and `revokeCredential`, which don't fit the generic create/remove shape. The main reason for the hand-written code is that a mint response contains a one-time plaintext secret that must never be cached in store state.

## Key elements
- **`useApiKeysStore`**: the Pinia setup store; it is the file's only store export.
- **`ApiKeyFilters`**: exported interface with just an optional `sort` string (the JSON:API sort CSV, the form a URL holds). Pagination is handled separately.
- **`maxExpiresAt`**: `ref<string>` filled from `response.maxExpiresAt` on every list search. It is `undefined` until the list has loaded, and the server's 422 remains the real guard.
- **Search function**: calls `listApiKeys` with `page`, `pageSize` and `sort`. The sort goes through `sortTokensOf(..., ApiKeySortItem)`. It returns `{ items, totalItems: meta.totalItems }`.
- **`mintCredential(data)`**: runs `createApiKey` inside `fetchAny`, so the call itself is not cached. It strips `secret` from the response and caches the remaining fields with `editApiKeyRecord`. It sets `status: 'active'` and `actions.revoke` from `useSessionStore().can('delete', 'ApiKey')`. It returns the full response, secret included, so the create view can show the one-time reveal modal.
- **`revokeCredential(id)`**: calls `revokeApiKey` through `fetchAny`. The API answers 204 with no body, so on success it patches the cached row by hand: `revokedAt` is set to the current time, `status` to `'revoked'`, and `actions.revoke` to `false`.
- **Re-exports from the generic CRUD API**: `apiKeys` (the dictionary), `apiKeysList`, `addApiKeyRecord`, `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `pageItemList`, `watchApiKeysSearch`.

## Relationships
- Depends on `useStructureCrudApi` from `@guebbit/vue-toolkit`, plus the shared `queryClient`, `useSessionStore`, and `sortTokensOf`.
- Uses the generated API client (`listApiKeys`, `createApiKey`, `revokeApiKey`, `ApiKeySortItem`) and the `ApiKey` / `CreateApiKeyRequest` types.
- `src/modules/api-keys/views/ApiKeyCreate.vue` is the consumer of `mintCredential`. It receives the secret and shows the reveal modal.
- `src/modules/api-keys/views/ApiKeysList.vue` is the list screen. It reads the list, filter and pagination state and uses `revokeCredential`.
- `src/modules/api-keys/index.ts` is the module entry point.
- `src/modules/api-keys/tests/store.spec.ts` and `src/modules/api-keys/tests/api-key-create-view.spec.ts` are the tests.

## Notes
- The plaintext `secret` must never enter store state. Callers of `mintCredential` must not persist the returned secret beyond the reveal modal. The same pattern is used in `src/modules/webhooks/store.ts` (`createSubscription`).
- The scrub-and-cache step sits inside the callback passed to `fetchAny`. `fetchAny` widens its return type to `| undefined` for its cached path, but no `key` is passed here, so that case cannot occur.
- `editApiKeyRecord(..., id, false)` in `revokeCredential` is load-bearing. `editRecord` defaults to `create: true`, so without `false` an uncached id would produce a ghost record containing only `revokedAt`.
- The minted record's `status` and `actions` are local guesses, because the mint response has neither. The next list read replaces the row with the server's version.
- The store has no `list`, `get`, `update`, `create` or `remove` from the generic API. The screens only read the list, nothing updates a key, and create and remove need the hand-written scrubbing.
- The revoke timestamp is the client's clock. The code treats this as acceptable because revocation takes effect immediately on the server, with no grace window.

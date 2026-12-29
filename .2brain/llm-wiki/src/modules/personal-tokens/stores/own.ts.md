---
source: src/modules/personal-tokens/stores/own.ts
source_sha256: 628aa12d120d4986eae2e53febaa01c73f35381409f4cff2a40e07068697cebb
context_sha256: 6a49918e06df2010332b009cd700f9d78fad4b846762a584b216e61a23ca8ba2
generated_at: 2026-12-29T06:09:06.453331+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/stores/own.ts

## Purpose
Pinia store (`usePersonalTokensStore`, id `personal-tokens`) for the viewer's own personal tokens. It wraps one `useStructureCrudApi` instance configured for search only, and adds hand-written actions for loading creation options, creating a token and revoking a token. The create action is hand-written so the one-time plaintext `secret` in the API response is never cached in store state.

## Key elements
- **`PersonalTokenFilters`**: search criteria type. It has only an optional `sort` string, a CSV in the API's JSON:API grammar, which is the form a URL holds.
- **`usePersonalTokensStore`**: the exported store.
- **`options`**: a ref holding `PersonalTokenOptions`, which describe what a new token may hold for this caller. It is set by `loadOptions` and is `undefined` until then.
- **Search state** exposed from the toolkit: `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems`, `pageItemList`, `isPlaceholder`, plus `watchPersonalTokensSearch` (the toolkit's `watchList`).
  - Search calls `listPersonalTokens` with `page`, `pageSize` and `sort`. The sort goes through `sortTokensOf(..., PersonalTokenSortItem)`.
  - The query uses resource key `personal-tokens` and the shared `queryClient`. `staleTime` is `0`.
- **`loadOptions()`**: calls `getPersonalTokenOptions` through `fetchAny` with no cache key. It takes a request ticket and writes `options` only if the ticket is still current. It rejects if the read fails.
- **`createToken(data)`**:
  - Calls `createPersonalToken`, then removes `secret` from the response.
  - Caches the remaining fields with `editRecord`, adding `status: 'active'` and `actions.revoke` from `useSessionStore().can('delete', 'PersonalToken')`.
  - Returns the full response, including the secret, so the caller can show the reveal modal.
- **`revokeToken(id)`**: calls `revokePersonalToken` (204, no body). It then patches the cached row with `revokedAt` set to the current time, `status: 'revoked'` and `actions.revoke: false`.
- **`useResetOnViewerChange`** hook: on a viewer change it clears `options` and resets the tickets.

## Relationships
- Consumed by `views/PersonalTokenCreate.vue` (creation and options) and `views/PersonalTokensList.vue` (listing and revocation).
- Exercised by `tests/store.spec.ts` and `tests/list-view.spec.ts`.
- Surfaced from the module through `src/modules/personal-tokens/index.ts`.
- Depends on `@api` (list, options, create and revoke calls, plus `PersonalTokenSortItem`), `@types`, and the `@guebbit/vue-toolkit` CRUD helper.
- Depends on infrastructure: `session.ts` (permission check), `query-client.ts`, `request-ticket.ts`, `sort.ts` and `use-reset-on-viewer-change.ts`.
- The module comment says `api-keys/store.ts`'s `mintCredential` follows the same reasoning.

## Notes
- The secret must never be persisted. `createToken` returns it only to the caller, and the generic `createOne` is avoided because it would cache the raw response.
- `createToken` does the scrub-and-cache inside the `fetchAny` callback. `fetchAny` widens its return type to `| undefined`, and the response is known to exist at that point.
- `editRecord(..., false)` in `revokeToken` is deliberate. The default inserts a new row, which would leave a ghost row holding only `revokedAt` if the id were not cached.
- `staleTime: 0` is deliberate. A create writes one record and no page, so a kept page would miss the new token or show a revoked one as active.
- The store has no `list`, `get`, `update`, `create` or `remove` from the toolkit. The screen only reads the list, nothing updates a token, and create and remove need the custom handling.
- The `status` and `actions` set locally after create and revoke are provisional. The next list read replaces them with the server's values.

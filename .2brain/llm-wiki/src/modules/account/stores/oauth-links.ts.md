---
source: src/modules/account/stores/oauth-links.ts
source_sha256: eb4d6983fa6cc40ceac1283937a633544bc52c34bf7458a5d42cd97308441c92
context_sha256: d2fc6ba1b808e66b03784c1c2894de9b9c81be52e95a3660ab0dd8a37e64b725
generated_at: 2026-12-14T10:15:01.595821+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/oauth-links.ts

## Purpose
Pinia store (Composition API) for the signed-in visitor's connected sign-in providers (OAuth links): listing, connecting and disconnecting. It uses a plain `ref` rather than the record structure, since a link has no detail page and is only read whole. It is distinct from `oauth-providers.ts`, which holds the deployment's public provider list.

## Key elements
- **`startProviderLink(provider, options)`**: standalone exported function (not part of the store). Calls `apiStartOAuthLink` with optional `continue` (same-origin landing path) and `locale`, and resolves with the provider's consent URL. Throws an `Error` if the server returns no `authorizeUrl`. Nothing is stored; the caller navigates the browser to the URL.
- **`useAccountOAuthLinksStore`** (store id `account-oauth-links`): exposes `links`, `loading`, `fetchLinks`, `unlinkProvider`.
  - `links`: `ref<OAuthLink[]>` of linked providers with their connection time. It never carries a provider's own id.
  - `loading` and `fetchAny`: come from `useStructureRestApi` (resource key `account-oauth-links`, shared `queryClient`). Every action runs through `fetchAny`.
  - `fetchLinks()`: loads the list from `apiListOAuthLinks`.
  - `unlinkProvider(provider)`: calls `apiUnlinkOAuthProvider`, takes the returned remaining links into `links` without a second read, then force-refetches the profile with `fetchProfile(true)`. Resolves with the links left.
- **`applyLinks`** (internal): writes `data.links` to `links` only if the request's claim is still valid, and returns the links now held.

## Relationships
- **`src/modules/account/components/ProfileConnectedAccounts.vue`**: the store's only intended consumer (it is documented as scoped to that component). The component re-reads the list after the provider callback returns.
- **`src/modules/account/stores/profile.ts`**: `unlinkProvider` calls `useAccountProfileStore().fetchProfile(true)`, because unlinking changes the user record and invalidates the cached `/account` ETag.
- **`src/modules/account/index.ts`** (module entry) and **`src/modules/account/tests/oauth-links-store.spec.ts`**: they are graph neighbors, and the spec covers this store. Nothing in this file refers to either directly.

## Notes
- **Stale-answer protection:** each read or unlink takes a ticket (`tickets.take()`, from `createRequestTickets`). A slower older answer will not overwrite a newer one.
- **Viewer change:** `useResetOnViewerChange` clears `links` and calls `tickets.reset()`. This invalidates in-flight answers for the previous person.
- **Step-up auth:** both connecting and disconnecting need a fresh session. The shared step-up prompt handles a stale session, so this file has no handling for it.
- **Not linked yet:** starting a link does not change `links`. The account is linked only after the browser returns via the provider callback.

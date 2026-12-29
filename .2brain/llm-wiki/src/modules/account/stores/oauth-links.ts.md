---
source: src/modules/account/stores/oauth-links.ts
source_sha256: 98c4ddf70b4b0ad858dc88f05e254f0280b0023f2a7267b0091f1b43f0f5dbcb
context_sha256: 81e65b8470e5ab42b0bd2812c35e1c26eed5f8bdb606a82c0eb748c58e21aa19
generated_at: 2026-12-29T05:59:19.482105+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/oauth-links.ts

## Purpose
Pinia store (Composition API) for the signed-in visitor's connected sign-in providers: listing them, starting a connection, and disconnecting one. It holds the links in a plain `ref` rather than a record structure, since a link has no detail page and is only read whole. It is distinct from `oauth-providers.ts`, which holds the deployment's public provider list.

## Key elements
- `startProviderLink(provider, options?)`: standalone exported function (not a store action). It calls `apiStartOAuthLink` with optional `continue` and `locale` params and resolves with the provider's consent `authorizeUrl`. It throws an `Error` if the server returns no URL. Nothing is stored, because the account is linked only after the browser returns through the callback.
- `alreadyUnlinked(provider)`: private `.catch` handler for disconnects. It rethrows anything that isn't a 404 (checked with `absentIs`). On a 404 it uses `orAlreadyDone` to re-read the list, and it counts the unlink as done if the provider is no longer in it.
- `useAccountOAuthLinksStore` (id `account-oauth-links`):
  - `links`: ref of `OAuthLink[]`, each with its connection time. It never carries a provider's own id.
  - `loading`: the loading flag from `useStructureRestApi`.
  - `fetchLinks()`: loads the list.
  - `unlinkProvider(provider)`: disconnects a provider, takes the remaining links from the answer without a second read, then re-fetches the profile with `fetchProfile(true)`. It resolves with the links left.
- Internal `applyLinks(data, claim)` writes `links` only if the request claim is still valid.

## Relationships
- `profile.ts`: `unlinkProvider` calls `useAccountProfileStore().fetchProfile(true)`. The unlink changes the user record and drops the `/account` etag, so the profile must be read again.
- `ProfileConnectedAccounts.vue`: the only intended consumer (the store is "scoped to" it). Per the comments, the panel re-reads the list after the OAuth callback.
- `index.ts`: part of the account module that this store belongs to.
- `oauth-links-store.spec.ts`: the store's test file.
- `logger.ts`: no use of it is visible in this file.

## Notes
- Ordering: `createRequestTickets()` ensures a slow older response never overwrites a newer one. `useResetOnViewerChange` clears `links` and resets the tickets when the viewer changes. This also discards responses still in flight for the previous person.
- Both actions run through `fetchAny` from `useStructureRestApi` (resource key `account-oauth-links`, shared `queryClient`).
- Stale-session errors are not handled here. The shared step-up prompt answers them for both connecting and disconnecting.

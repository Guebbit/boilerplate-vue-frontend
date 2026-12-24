---
source: src/modules/admin-key/session.ts
source_sha256: 277fd3e3f4e3ab5d2dc011482704cd7d892c3ea684d44b144ec69764ba858487
context_sha256: ab13f1793c27117b041a7660640826797a48dcba89c9fb4603a6c8746a8c8532
generated_at: 2026-12-24T23:20:28.554962+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/session.ts

## Purpose
Implements the shared admin key as this app's session. The key is held in `sessionStorage`, so it is gone when the tab closes. It is sent as the bearer token on every request, never in a query string or a `VITE_` variable. There is no refresh and no idle timeout: the key works until the first 401 drops it, or until the user logs out in this tab.

## Key elements
- `adminKey` (module-private): a Vue `ref` seeded from `sessionStorage` via `storedKey()`. It is `undefined` until a key is entered.
- `ADMIN_VIEWER` / `ADMIN_ABILITIES` (private): the fixed identity (`id: 'admin-key'`, role `admin`, verified) and a CASL `manage all` rule. They only decide what the UI shows. The server re-checks every request.
- `identify()` (private): sets the viewer on `useSessionStore` if a key is held and no viewer is set yet.
- `checkKey(key)`: calls `checkAdminKey` with an explicit `Authorization: Bearer` header, because the key isn't stored yet. It resolves on 204 and rejects with the problem otherwise, such as a 401 for an unknown key.
- `signInWithKey(key)`: stores the key in the ref and in `sessionStorage`, then calls `identify()`.
- `dropKey()`: clears the ref and the stored key, resets the viewer to guest, and calls `useAnalyticsConsentStore().syncTracker()`.
- `adminKeySession` (a `SessionCredential`):
  - `authorize` adds the bearer header when a key is held.
  - `hasSession` is true exactly when a key is held.
  - `restore` calls `identify()` and fetches nothing.
  - `onUnauthorized` drops the key and signals expiry on a qualifying 401 (see Notes).
  - `noteActivity` is a no-op.

## Relationships
- **Shared infrastructure and API (not module neighbors)**: the file supplies the `SessionCredential` implementation and drives `useSessionStore` (`setViewer`, `signalExpired`). It uses `checkAdminKey` from `@api`, the `REAUTH_REQUIRED` error code, the `readJson`/`writeJson` storage helpers, `getFirstApiError` and `onResponseReject` for HTTP errors, and `useAnalyticsConsentStore` when the key is dropped.
- **Neighbors in `src/modules/admin-key/`**: `src/modules/admin-key/module.ts`, `src/modules/admin-key/routes.ts` and `src/modules/admin-key/views/AdminKey.vue` are the likely consumers of these exports, and `src/modules/admin-key/tests/session.spec.ts` covers the file. The file's content doesn't show how any of them use it.

## Notes
- `onUnauthorized` receives every failed request, not only 401s. It drops the key only when all three of these hold:
  - the status is 401;
  - a key is currently held;
  - the first API error code is not `REAUTH_REQUIRED`.
- Otherwise the key is left alone. This covers non-401 failures and step-up 401s, where the key is fine but the request wanted more proof.
- A 401 with no key held is the key screen's own check of a typed key. That screen answers it on the field, so no session expires.
- In every branch, `onUnauthorized` returns `Promise.resolve(onResponseReject(error))`.
- `dropKey()` does not call `signalExpired()`. Only the 401 path in `onUnauthorized` does, so Logout forgets the key without signalling expiry.

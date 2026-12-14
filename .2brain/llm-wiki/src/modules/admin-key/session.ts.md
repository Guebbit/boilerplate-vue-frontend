---
source: src/modules/admin-key/session.ts
source_sha256: bab9fff66968282769433e74471a702e33d88d94cc40333e9b7ed05bf7217fff
context_sha256: 648c2cfd05e7672b68fad95a3f60b4da9fe307740896ae1208687ae2adf8af81
generated_at: 2026-12-14T08:18:49.182024+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/session.ts

## Purpose
Implements the shared admin key as this app's session. The key is kept in `sessionStorage` (cleared when the tab closes) and sent as a bearer token on every request. It is never put in a query string or a `VITE_` variable. There is no sign-out, refresh, or idle timeout: the key either works, or the first 401 drops it.

## Key elements
- `checkKey(key)`: calls `checkAdminKey` with an explicit `Authorization: Bearer <key>` header, because the key isn't stored yet. It resolves on a 204 and rejects with the problem otherwise (a 401 for an unknown key).
- `signInWithKey(key)`: stores the key in the in-memory `ref` and in `sessionStorage` (via `writeJson`), then calls `identify()`.
- `adminKeySession`: the `SessionCredential` the shell uses.
  - `authorize`: sets the `Authorization` header when a key is held.
  - `hasSession`: true exactly when a key is held.
  - `restore`: calls `identify()` and resolves. There is nothing to fetch.
  - `onUnauthorized`: described under Notes.
  - `noteActivity`: a no-op, because there is no idle clock.
- Private helpers:
  - `storedKey()`: reads a non-empty string key from `sessionStorage`.
  - `adminKey`: a Vue `ref` seeded from `storedKey()`.
  - `identify()`: sets the viewer in the session store once, if a key is held and no viewer is set.
  - `dropKey()`: clears the key from memory and storage, and resets the viewer to guest.
- Constants:
  - `ADMIN_VIEWER`: a fixed identity (`id: 'admin-key'`, `role: 'admin'`).
  - `ADMIN_ABILITIES`: CASL `manage` on `all` for `tenant`. This only drives what the UI shows; the server re-checks every request.

## Relationships
- `src/modules/admin-key/module.ts`: not imported here. The shared contract is the `SessionCredential` shape, which this file exports as `adminKeySession`.
- `src/modules/admin-key/views/AdminKey.vue`: the key screen. It would use `checkKey` and `signInWithKey`; the comments say a 401 on a typed key is answered "on the field" by that screen.
- `src/modules/admin-key/tests/session.spec.ts`: tests for this file.
- Outside the module, it depends on `@api` (`checkAdminKey`), `ERROR_CODES`, `useSessionStore` (`setViewer`, `signalExpired`), `readJson` / `writeJson`, `getFirstApiError`, and `onResponseReject`.

## Notes
- The shell passes every failed request to `onUnauthorized`, not only 401s. It forgets the key and calls `signalExpired()` only when all of these hold:
  - the status is 401;
  - a key is held;
  - the error code is not `REAUTH_REQUIRED`.
- Otherwise the key is left alone and the error is passed on through `onResponseReject`. That covers non-401 failures, step-up 401s, and a 401 with no key held (the key screen's own check of a typed key).
- In every case `onUnauthorized` returns a promise from `onResponseReject(error)`.
- `checkKey` does not store the key. Only `signInWithKey` persists it.

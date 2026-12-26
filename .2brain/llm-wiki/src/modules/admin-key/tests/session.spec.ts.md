---
source: src/modules/admin-key/tests/session.spec.ts
source_sha256: f71cea27e8b4b6b0d0743d79b0b23fee8d2a44ac941755dc377133fd13eeacec
context_sha256: 001af4b43bcba326e5f5734412ae1871d8c6ffe21e9fb0693c7d860ad2bc7ad2
generated_at: 2026-12-24T23:21:03.070203+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/session.spec.ts

## Purpose
Vitest spec that verifies the admin key works as the app's session credential. It runs through the real axios interceptor chain against a real HTTP server (MSW's node interceptor). It checks that the key is sent as the bearer token, that no account call is made, and that a refused key is forgotten.

## Key elements
- `API`, `KEY`: the base URL (`http://api.test`) and a 64-character hex key (`'ab'` repeated 32 times) that stands in for the visitor's typed key.
- `arrived` / `accepts`: module-level state. `arrived` records each request's path and `Authorization` header. `accepts` makes the MSW handler return 200 (`{ items: [] }`) or 401 (`UNAUTHORIZED`).
- `beforeEach`: resets the state, clears `sessionStorage`, creates a fresh Pinia, and mounts a catch-all `GET ${API}/*` handler via `server.use`.
- `load()`: calls `vi.resetModules()` and stubs `VITE_API_URL`. It then dynamically imports the http plugin, the session shell, analytics consent, the admin-key session module and the admin-key routes module. It registers `adminKeySession` with `shell.registerSessionCredential`, runs `installInterceptors()`, and returns everything together, with `routes` set to the routes module's default export.
- Test cases:
  - A step-up 401 (`REAUTH_REQUIRED`), passed straight to `adminKeySession.onUnauthorized`, rejects and keeps the key.
  - A 500 keeps the key.
  - The key is sent as `Bearer <KEY>`, and only the requested path is hit.
  - No `Authorization` header is sent before a key is entered.
  - After `signInWithKey`, `isAuth` is true, `can('create', 'Note')` is true, and the key is stored under `app:admin-key`.
  - A 401 on a stored key clears `isAuth` and the storage entry, and calls `syncTracker` once.
  - The `Logout` route's `beforeRouteEnter` guard forgets the key, clears `viewer`, calls `syncTracker`, and returns `{ name: 'Login', params: { locale: 'en' } }`.
  - A 401 on an explicitly supplied `Authorization` header does not change `expiredSignal`.

## Relationships
- `src/modules/admin-key/session.ts`: provides `adminKeySession` (with its `onUnauthorized`) and `signInWithKey`, the code under test.
- `src/modules/admin-key/routes.ts`: its default export is searched for the `Logout` route, and that route's guard is called directly.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the 401 problem payload.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors` wires the real interceptor chain into the freshly loaded http plugin.
- `tests/support/unit/msw-server.ts`: `server` is the MSW server that the per-test handlers are added to.
- It also imports `@/infrastructure/http`, `@/infrastructure/session.ts` and `@/infrastructure/analytics-consent.ts` (none of them are graph neighbors).

## Notes
- Modules are re-imported for every case, so each test gets fresh module state and no key.
- The step-up test calls `onUnauthorized` directly. Through the interceptor chain, the step-up flow handles that 401 first and waits for a prompt. `onUnauthorized` only sees it when that flow has nothing left to do.
- The `Logout` guard is called with `this` as `undefined`, as the router does, and with `START_LOCATION` plus a `locale` param.
- The last test passes the `Authorization` header explicitly. It has no stored key.

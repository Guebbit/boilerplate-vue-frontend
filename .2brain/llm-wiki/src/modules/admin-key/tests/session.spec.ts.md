---
source: src/modules/admin-key/tests/session.spec.ts
generated_at: 2026-12-14T08:19:36.987493+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/session.spec.ts

## Purpose
Vitest spec that exercises the admin-key session (`src/modules/admin-key/session.ts`) end to end. It runs through the real HTTP interceptor chain against a real HTTP server (MSW's node interceptor). It checks that the typed key arrives as the bearer token, that no account call is made, and that a refused key is forgotten.

## Key elements
- `API`: base URL (`http://api.test`). It is stubbed into `VITE_API_URL` and is where the MSW handlers are mounted.
- `KEY`: the test admin key (`'ab'` repeated 32 times).
- `arrived` / `accepts`: shared state reset in `beforeEach`. `arrived` records the path and `Authorization` header of every request that reached the server. `accepts` decides whether the catch-all `GET ${API}/*` handler returns `{ items: [] }` or a 401 problem body.
- `beforeEach`: clears `arrived` and `sessionStorage`, activates a fresh Pinia, and registers the catch-all handler through `server.use`.
- `load()`: resets modules, stubs the env, and dynamically imports `@/infrastructure/http`, the shell session module (`@/infrastructure/session.ts`) and the admin-key session module (`../session.ts`, i.e. `src/modules/admin-key/session.ts`). It calls `shell.registerSessionCredential(session.adminKeySession)`, runs `installInterceptors()`, and returns `{ ...httpPlugin, shell, session }`. Each test therefore starts with no key.
- Test cases:
  - A step-up 401 (`REAUTH_REQUIRED`) passed directly to `adminKeySession.onUnauthorized` rejects and keeps the key. The test builds an `AxiosError` by hand.
  - A 500 keeps the key.
  - After `signInWithKey`, the next request carries `Bearer <KEY>` and is the only request that reaches the server.
  - Before sign-in, no `Authorization` header is sent.
  - Once the key is kept, `isAuth` and `can('create', 'Note')` are true from the tab alone. The key is stored in `sessionStorage` under `app:admin-key` as JSON.
  - A 401 on a stored key logs the user out (`isAuth` is false) and removes the stored key.
  - A 401 for a key passed explicitly in the `Authorization` header does not change `expiredSignal`.

## Relationships
- `src/modules/admin-key/session.ts`: the module under test. The spec uses `adminKeySession` (including `onUnauthorized`) and `signInWithKey`.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)` to build the problem payload for the step-up case.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` wires the real interceptor chain onto the freshly loaded http plugin.
- `tests/support/unit/msw-server.ts`: provides the shared MSW `server`. The spec adds per-test handlers on it.
- It also uses `@/infrastructure/http` (`orvalMutator`) and the shell session module (`registerSessionCredential`, `useSessionStore`), which are not graph neighbors.

## Notes
- Modules are reloaded with `vi.resetModules()` and imported dynamically in every test, so module-level state does not leak between cases.
- The step-up test calls `onUnauthorized` directly. Through the interceptor chain the step-up flow would take that 401 first and wait for a prompt. `onUnauthorized` only sees such a 401 when that flow has nothing left to do.
- The `/boom` handler in the 500 test is added on top of the `beforeEach` catch-all. The spec relies on this handler taking precedence for `/boom`.

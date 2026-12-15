---
source: src/modules/admin-key/tests/session.spec.ts
generated_at: 2026-12-15T05:21:23.987449+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/session.spec.ts

## Purpose
Vitest spec that checks the admin key works as the app's session. It runs the real axios interceptor chain against a real HTTP server (MSW's node interceptor). It verifies that the key is sent as a bearer token, that no account route is called, and that a key the server refuses is forgotten.

## Key elements
- `API`, `KEY`: the base URL (`http://api.test`) and a 64-character hex key used as the typed admin key.
- `arrived`, `accepts`: per-test state. `arrived` records each request's path and `Authorization` header. `accepts` set to `false` makes every request answer 401.
- `beforeEach`: resets `arrived` and `accepts`, clears `sessionStorage`, and activates a fresh Pinia. It then mounts a catch-all `GET ${API}/*` MSW handler that records requests and returns either `{ items: [] }` or a 401 problem body.
- `load()`: resets modules and stubs `VITE_API_URL`. It dynamically imports the http plugin (`@/infrastructure/http`), the shell session module (`@/infrastructure/session.ts`) and the admin-key session module (`../session.ts`). It then calls `registerSessionCredential(session.adminKeySession)` and `installInterceptors()`. It resolves to `{ ...httpPlugin, shell, session }`, so every test starts with no key.
- Test cases:
  - A 401 carrying `REAUTH_REQUIRED` and a non-401 (500) failure both keep the key. The step-up case calls `adminKeySession.onUnauthorized` directly with a hand-built `AxiosError`, because the interceptor's step-up flow normally takes that 401 first.
  - After `signInWithKey`, the next request carries `Bearer <KEY>` and only the requested path arrives.
  - Before sign-in, the request has no `Authorization` header.
  - After sign-in, `isAuth` is true, `can('create', 'Note')` is true, and the key is stored in `sessionStorage` under `app:admin-key` (JSON-encoded).
  - A server-refused key clears `isAuth` and the stored key.
  - A 401 for a key supplied explicitly via the `Authorization` header (`/admin-key`) does not change `expiredSignal`.

## Relationships
- `src/modules/admin-key/session.ts`: the module under test. The spec uses `signInWithKey` and `adminKeySession`, including its `onUnauthorized` hook.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)` to build the 401 problem payload.
- `tests/support/unit/install-interceptors.ts`: `installInterceptors()` wires the interceptor chain after the modules are loaded.
- `tests/support/unit/msw-server.ts`: the shared MSW `server`, to which each test adds handlers.

## Notes
- All tests go through `load()` and `vi.resetModules()`, so module-level state such as the session store and credential registration never leaks between cases.
- The tests use `.then` chains and rejection handlers instead of `async`/`await`. A resolved request in an expected-failure case throws an explicit error, so a swallowed failure cannot pass silently.

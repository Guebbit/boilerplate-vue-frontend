---
source: src/modules/admin-key/tests/session.spec.ts
source_sha256: 7471dc5c3b234d1bfb8be9eda37778d8ba789c27b7679dfac3cc8a6a5f6d40a0
context_sha256: f1dcd26038c46187103221c2b8b655c476006c56f429c38a6421d85755838077
generated_at: 2026-12-19T04:32:38.240390+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/session.spec.ts

## Purpose
Vitest spec that tests the admin-key session end to end. It uses the real interceptor chain and a real HTTP server (MSW's node interceptor). It checks that the key goes out as the bearer token, that no account call is made, and that a key the server refuses is forgotten.

## Key elements
- `API`, `KEY`: the base URL `http://api.test`, and a 64-character hex key (`'ab'` repeated 32 times) standing in for what the visitor types.
- `arrived` / `accepts`: module-level test state. `arrived` records the path and `Authorization` header of each request the server receives. `accepts` is a switch: when `false`, every request gets a 401 with an `UNAUTHORIZED` error body.
- `beforeEach`: resets `arrived` and `accepts`, clears `sessionStorage`, installs a fresh Pinia, and registers a catch-all `GET ${API}/*` MSW handler that records requests and answers according to `accepts`.
- `load()`: calls `vi.resetModules()`, stubs `VITE_API_URL`, and dynamically imports the http plugin, the shell session module and the admin-key session module. It registers `adminKeySession` with `shell.registerSessionCredential`, awaits `installInterceptors()`, and returns the http plugin exports (`orvalMutator`), `shell` and `session`. Each test therefore starts with no key.
- Test cases in the `the admin key as the session` suite:
  - A 401 that asks for a step-up (`REAUTH_REQUIRED`) keeps the key. This test calls `adminKeySession.onUnauthorized` directly with a hand-built `AxiosError`, and the call must reject.
  - A non-401 failure (500 on `/boom`) keeps the key.
  - After `signInWithKey`, the next request carries `Authorization: Bearer <KEY>`, and the only request that reaches the server is `/notes`.
  - Before any key is entered, requests carry no `Authorization` header (`null`).
  - After sign-in, the store reports `isAuth` and `can('create', 'Note')`, and `sessionStorage['app:admin-key']` holds the JSON-encoded key.
  - A key the server refuses with 401 is forgotten. `isAuth` becomes `false` and the storage entry is removed.
  - A 401 on a request that already carries a typed `Authorization: Bearer` header does not change `expiredSignal`, so it is not reported as an expired session.

## Relationships
- `src/modules/admin-key/session.ts` is the module under test. The spec uses `signInWithKey` and `adminKeySession`, including its `onUnauthorized` hook.
- `tests/support/unit/fixtures.ts` supplies `aProblem`, which builds the problem payload for the step-up test.
- `tests/support/unit/install-interceptors.ts` supplies `installInterceptors`, which wires the interceptors onto the freshly imported http plugin.
- `tests/support/unit/msw-server.ts` supplies the shared MSW `server`. Each test adds its handlers to it.

## Notes
- Modules are re-imported for every test, so the session store and interceptors never carry state over between cases.
- The step-up test calls `onUnauthorized` directly because, through the interceptor chain, the step-up flow handles that 401 first and waits for a prompt. `onUnauthorized` only sees such a 401 when that flow has nothing left to do.
- The tests use `.then` chains, not `async/await`. Rejection cases throw in the success branch so that an unexpected success fails the test.

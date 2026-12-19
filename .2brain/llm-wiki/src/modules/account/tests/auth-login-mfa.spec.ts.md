---
source: src/modules/account/tests/auth-login-mfa.spec.ts
source_sha256: 11199c0907f9eda532c4ec3503d5b208d69279f0b1b4c26a9de9df0afa044863
context_sha256: db7a4e18ffa95019d78c88a233ed7488bbd337bd453ac4166b2b7e57c61263bb
generated_at: 2026-12-19T06:13:32.832246+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-login-mfa.spec.ts

## Purpose
Unit tests for the union narrowing in `useAccountAuthStore().login()`. When the login response is an MFA challenge, `login()` must resolve with the challenge and must not touch the session store or the profile store. The bug these tests guard against stored `undefined` as a token, then got a 401 fetching the profile with it, which locked every 2FA account out. The plain `session` branch is covered mainly by `auth-session.spec.ts`. This file only checks that the two outcomes can be told apart.

## Key elements
- **`responses`**: a per-test map from `"METHOD /url"` to a canned response. `beforeEach` resets it with a default `POST /account/login` returning `{ token: 'jwt-token' }` and a `GET /account` profile built with `accountView(...)`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. It looks up `responses[key]` and passes it through `parseOrvalFixture(method, url, ...)` before resolving.
- **`requestedUrls()`**: returns the URLs of all calls the mocked `orvalMutator` has received, in call order.
- **`MFA_CHALLENGE`**: a fixture with `mfaRequired`, `challenge`, `expiresAt`, an email entry in `methods`, and `defaultMethod: 'email'`.
- **`describe('login — the mfa branch')`** has three tests:
  - `login()` resolves with `{ kind: 'mfa', challenge, expiresAt, methods, defaultMethod }`, echoed from the response.
  - Only `/account/login` is requested, so the profile is never fetched.
  - `useCredentialStore().accessToken` is `undefined`, and the session store's `viewer` is `undefined` and `isAuth` is `false`.
- **`describe('login — the session branch')`**: a plain account resolves with `{ kind: 'session' }`, and `useSessionStore().isAuth` is `true`.

## Relationships
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, so no real network calls happen. The tests also use it to inspect which requests were made.
- `src/modules/account/stores/auth.ts`: provides `useAccountAuthStore`, the subject under test.
- `src/modules/account/stores/credential.ts`: provides `useCredentialStore`, whose `accessToken` is asserted to stay unset on the MFA path.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the mock and the tests.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` checks the canned responses against the schema for the given method and URL.
- `tests/support/unit/account-view.ts`: `accountView` builds the default `GET /account` response.

## Notes
- Each test starts from a fresh Pinia (`setActivePinia(createPinia())`) and `vi.clearAllMocks()`, so mock call history and store state do not leak between tests.
- The default `GET /account` response is there because the session store fetches the profile for every identified viewer. Any spec that logs someone in needs an answer for it.
- The tests return promises (`.then(...)`) rather than using `async`/`await`.

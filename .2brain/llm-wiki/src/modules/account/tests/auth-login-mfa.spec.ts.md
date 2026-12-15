---
source: src/modules/account/tests/auth-login-mfa.spec.ts
generated_at: 2026-12-14T10:17:15.505207+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-login-mfa.spec.ts

## Purpose
Unit tests for the union narrowing in `useAccountAuthStore().login()`. They check that the `mfa` branch resolves with the challenge and touches neither the session store nor the profile store. The bug this guards against stored `undefined` as a token, then got a 401 fetching the profile with it, which locked every 2FA account out. The plain `session` branch is mostly covered by `auth-session.spec.ts`. This file only checks that the two branches are told apart, plus one `session` sanity test.

## Key elements
- `responses` — per-test map of canned responses, keyed by `"METHOD /url"`. `beforeEach` seeds it with a plain-login token (`POST /account/login`) and an `accountView` profile (`GET /account`).
- `vi.mock('@/infrastructure/http')` — replaces `orvalMutator` with a mock. It looks up `responses[key]` and passes it through `parseOrvalFixture` before resolving.
- `requestedUrls()` — returns the URLs of all calls the mocked transport has seen, in call order.
- `MFA_CHALLENGE` — fixture for a login answer that asks for a second factor. It has `mfaRequired`, `challenge`, `expiresAt`, an email `methods` entry and `defaultMethod`.
- `describe('login — the mfa branch')`:
  - Login resolves with `{ kind: 'mfa', challenge, expiresAt, methods, defaultMethod }`.
  - The only request made is `/account/login`, so the profile is never fetched.
  - `credential.accessToken` and `session.viewer` stay `undefined`, and `session.isAuth` is `false`.
- `describe('login — the session branch')` — a plain login resolves with `{ kind: 'session' }` and `session.isAuth` becomes `true`.

## Relationships
- `src/modules/account/stores/auth.ts` — the system under test, `useAccountAuthStore().login()`.
- `src/modules/account/stores/credential.ts` — `useCredentialStore().accessToken` is asserted to be untouched on the MFA path.
- `src/infrastructure/http/index.ts` — its `orvalMutator` is mocked, so no real HTTP is made.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/orval-fixture-schema.ts` — `parseOrvalFixture` checks the canned responses inside the mock.
- `tests/support/unit/account-view.ts` — `accountView()` builds the `GET /account` fixture.

## Notes
- `useSessionStore()` comes from `@/infrastructure/session.ts` and is read for `viewer` and `isAuth`.
- Each test sets `responses['POST /account/login']` itself, since the default is the plain-token response.
- `beforeEach` creates a fresh Pinia and calls `vi.clearAllMocks()`, so call history and store state do not leak between tests.
- The tests return promises with `.then(...)` instead of using `async`/`await`.

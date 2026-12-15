---
source: src/modules/account/tests/auth-session.spec.ts
generated_at: 2026-12-14T10:17:48.223568+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-session.spec.ts

## Purpose
Unit tests for the account auth store's session flows: `login`, `logout`, `logoutEverywhere` and password reset request. Only the HTTP transport (`orvalMutator`) is mocked, with answers keyed by request URL. The generated client and the session, profile, credential and observability stores all run for real. `signup` is covered in a separate `auth-signup.spec.ts`.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a function that looks up `METHOD /path` in `responses`. It passes the result through `parseOrvalFixture`, so fixtures are validated against the contract.
- **`responses`**: a per-test table of endpoint answers, rebuilt in `beforeEach`. Defaults cover:
  - `POST /account/login`
  - `GET /account`
  - `POST /account/password/reset`
  - `POST /account/password/reset/confirm`
  - `POST /account/logout`
  - `DELETE /account/sessions`
  
  A test overrides single entries instead of re-mocking.
- **`USER`**: the shared fixture user (`u1`, `ada`, role `customer`).
- **`requestedUrls()`**: returns, in order, the URLs passed to the mocked transport.
- **`beforeEach`**: sets a fresh Pinia, calls `resetConfig()` and `vi.clearAllMocks()`, and resets `responses`.
- **`describe('login')`** covers:
  - the token is stored, and the account view in the login answer is adopted with no further call;
  - cookie mode signs in without a token;
  - a fresh tab that was told cookie mode at boot via `loadSessionMode()` signs in correctly, and the frontend writes no `isAuth` cookie;
  - the remember checkbox maps to `remember: 'long'`, otherwise `undefined`;
  - `session.viewer` is exactly `{id, email, role, verified}`, with `isAuth` true;
  - an admin's published rules answer through `session.can(...)`, with no wildcard rule and no platform-scoped rights;
  - `clearSession()` drops the rules;
  - `GET /account` is read when the login answer carries no account;
  - a login answer with no token leaves the session anonymous (via a one-off `mockImplementationOnce` that bypasses `parseOrvalFixture`).
- **`describe('logout')`**: asserts that `logout` calls `/account/logout` and clears the token and viewer. The visible content ends partway through this block.

## Relationships
- `src/modules/account/stores/auth.ts` (`useAccountAuthStore`) is the unit under test.
- `src/modules/account/stores/credential.ts` (`useCredentialStore`) is used to inspect `accessToken` and set `mode`. It is also used for `loadSessionMode()` and `clearSession()`.
- `src/modules/account/stores/profile.ts` (`useAccountProfileStore`) is imported. Its use is not visible in the shown portion.
- `src/infrastructure/http/index.ts` provides `orvalMutator`, which is mocked.
- `tests/support/unit/wire-modules.ts` provides `wireModulesIntoCore()`, called at module load.
- `tests/support/unit/orval-fixture-schema.ts` provides `parseOrvalFixture` and `contractRequest`.
- `tests/support/unit/account-view.ts` provides `accountView(user, rules?)`, which builds account-view fixtures.
- `tests/support/unit/config-answer.ts` provides `configAnswer(...)` for the `GET /config` answer.

## Notes
- Because the real session store (`useSessionStore`, imported from `@/infrastructure/session.ts`) is asserted against rather than mocked, the tests check the same state the router guards read. It is read for `isAuth`, `viewer`, `can` and `tenantAbility`.
- An unknown endpoint resolves to `undefined` instead of throwing, since several actions ignore their response body.
- Tests return promises (`.then` chains) rather than using `async`/`await`.
- The `verified: false` expectation relies on the fixture never setting `verifiedAt`.

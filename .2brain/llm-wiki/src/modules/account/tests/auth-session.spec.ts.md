---
source: src/modules/account/tests/auth-session.spec.ts
source_sha256: 9340e4b8a7572834ebf41d4b26596113b19ddd43130fbbfde6a08363c9fd665b
context_sha256: 281d75651c1c9549dc07a8b06dc58826306052ad2aa86983a15d393d58bb1fa0
generated_at: 2026-12-19T06:14:04.958980+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-session.spec.ts

## Purpose
Vitest unit tests for the account auth store's session flows: `login`, `logout`, `logoutEverywhere` and the password-reset request. Only the HTTP transport (`orvalMutator`) is mocked. The generated client and the real session, profile, credential and observability stores all run unmodified. Assertions therefore check the same state the router guards read. `signup` is covered in `auth-signup.spec.ts`.

## Key elements
- **`wireModulesIntoCore()`**: called at module load to hook the account module into the core infrastructure.
- **`USER`**: shared user record (`u1`, `ada`, `customer`) used across the assertions.
- **`responses`**: a per-test table of answers keyed by `METHOD /path`. `beforeEach` rebuilds it with defaults for login, `GET /account`, password reset and confirm, logout, and `DELETE /account/sessions`. A test overrides a single entry instead of re-mocking.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. It looks up `responses[key]` and passes the result through `parseOrvalFixture`. An unknown endpoint resolves to `undefined` instead of throwing.
- **`requestedUrls()`**: returns the URLs sent to the mocked transport, in order.
- **`beforeEach`**: sets up a fresh Pinia, calls `resetConfig()`, clears the mocks and resets `responses`.
- **`describe('login')`**: covers these cases:
  - The token is stored and the account view in the answer is adopted, with only one call made.
  - Cookie mode signs in without a token.
  - A fresh tab whose boot answered cookie mode (via `loadSessionMode`) signs in, and the frontend writes no `isAuth=` cookie.
  - The remember checkbox maps to `remember: 'long'`, and to `undefined` otherwise.
  - The viewer projection (`id`, `email`, `role`, `verified`) is published, with `isAuth` true.
  - The published rules drive `session.can`: admin gets the published `Locale` rules but not `ObservabilitySnapshot`.
  - `clearSession()` drops the rules.
  - A login answer with no account view falls back to `GET /account`.
  - A login response with no token leaves the session anonymous.
- **`describe('logout')`**: the visible part checks that `logout` calls `/account/logout` last and clears the access token and viewer. The file listing is truncated after that.

## Relationships
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked here and is the only seam to the network.
- `src/modules/account/stores/auth.ts`: `useAccountAuthStore` is the subject under test.
- `src/modules/account/stores/credential.ts`: `useCredentialStore` supplies `accessToken`, `mode` (`'cookie'` is set in some tests), `loadSessionMode()` and `clearSession()`.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore` is imported and runs for real behind login.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore`.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates mocked answers against the contract. `contractRequest` is also imported.
- `tests/support/unit/account-view.ts`: `accountView(user, rules?)` builds account-view fixtures.
- `tests/support/unit/config-answer.ts`: `configAnswer` builds the `GET /config` fixture.

## Notes
- The mock deliberately skips the real client's contract check in one case. The "no token" test uses `mockImplementationOnce` to return `{}` directly. It does this to exercise `getTokenFromResponse`'s own defence.
- The `verified: false` expectation relies on the fixture never setting `verifiedAt`.
- `admin` rules in the tests are concrete keys, with no `manage` wildcard. An unrestricted tenant role does not gain platform-scoped abilities.

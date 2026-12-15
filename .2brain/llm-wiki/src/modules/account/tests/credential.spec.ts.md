---
source: src/modules/account/tests/credential.spec.ts
source_sha256: 2bf5bad917ade5a4ee9cf0bcdbe2e3680f9ff5eac7900dfce14abf03bdba4cb7
context_sha256: ab9f10f6ce8c664fbd35aed287852bc7c8d131f956222b594eb7840d2ec32246
generated_at: 2026-12-14T10:18:34.784132+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/credential.spec.ts

## Purpose
Unit tests for the account module's credential store (`src/modules/account/stores/credential.ts`). The store holds the token or cookie that proves a session, refreshes it, reads the viewer, syncs across tabs, and handles every way a session can end. The core session store (`viewer`, rules, `isAuth`) is used for real because `isAuth` derives from a held session plus a viewer. Only `@api` is mocked, at the network boundary.

## Key elements
- `viewOf(tenant, overrides)`: builds a `GET /account` response with the given tenant rules. It is validated against `schemas.GetAccountResponse` through `contractBody`.
- `getAccountMock`, `refreshTokenMock`, `getConfigMock`, `logoutMock`, `logoutAllMock`: deliberately untyped `vi.fn()` stubs. The `vi.mock('@api', ...)` factory forwards `getAccount`, `getConfig`, `refreshToken`, `logout` and `logoutAll` to them. `touchSession` is stubbed to resolve with a fresh `lastActiveAt`.
- `useSessionStore` and `useCredentialStore`: imported dynamically after the mocks are set up. The account module's `module.ts` is also imported dynamically, and `wireSessionCredential(accountModule.session)` connects its credential to the core, as the app does.
- `signedIn()`: sets an access token and a viewer, since `isAuth` needs both. It returns the credential store.
- `cookieJar()`: reads jsdom's real `document.cookie` as a plain map.
- Global `beforeEach`: creates a fresh Pinia, calls `resetConfig()`, clears the mocks, and sets default resolved values for `getAccount`, `logout` and `logoutAll`.
- `describe('setAccessToken …')`:
  - The backend sets the `isAuth` cookie, so the store writes none of its own.
  - The `rememberMe` marker is set only when remember was chosen.
  - The marker's lifetime matches the longest tier in `lifetimes` (14 days in the test).
  - The marker survives a refresh that omits `remember`.
  - The marker is not started by a login that never opted in.
  - Nested `describe` for the `Secure` cookie attribute: it is appended over `https:` and absent over `http:`. The `Document.prototype.cookie` setter is spied on and forwarded to the native setter.
- `describe('loadViewer')`: checks that the viewer projection carries `thumbnailUrl` (and leaves it undefined when absent) and sets `verified` from `verifiedAt`. It also checks that the tenant rules come from the same answer as the viewer. The file is cut off in this excerpt, so later tests are not covered here.

## Relationships
- `tests/support/unit/orval-fixture-schema.ts`: provides `contractBody`, which validates fixtures against the generated schemas.
- `tests/support/unit/fixtures-account.ts`: provides `anAccount`, the account fixture factory.
- `tests/support/unit/account-view.ts`: provides `accountView`, which wraps an account and tenant rules into a view.
- `tests/support/unit/fixtures.ts`: provides `aProblem`.
- `tests/support/unit/config-answer.ts`: provides `configAnswer`.
- `tests/support/unit/fake-session.ts`: provides `wireSessionCredential`.
- `tests/support/stub.ts`: provides `asStub`.
- `aProblem`, `configAnswer` and `asStub` are imported but not used in the visible portion.

## Notes
- jsdom keeps `document.cookie` for the whole file, not per test. The `setAccessToken` block therefore calls `clearSession()` in its own `beforeEach`, because earlier `signedIn()` calls set cookies.
- A raw `document.cookie` read cannot show whether `Secure` was requested, since jsdom enforces it against the http origin. The Secure tests spy on the cookie setter instead.
- The `vi.fn()` mocks are untyped on purpose. Each forwarding arrow in the `@api` mock carries an eslint-disable for `no-unsafe-return`.

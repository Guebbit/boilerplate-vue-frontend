---
source: src/modules/account/tests/credential.spec.ts
source_sha256: 6bae4b9a76ce8218c9675681d20ca40e9b8d38b70b2bf921c52bb4fb20f1cc0f
context_sha256: ab9f10f6ce8c664fbd35aed287852bc7c8d131f956222b594eb7840d2ec32246
generated_at: 2026-12-24T23:33:56.715398+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/credential.spec.ts

## Purpose
Vitest unit spec for the account module's credential store (`src/modules/account/stores/credential.ts`). The store holds the token or cookie that proves a session, and it handles refresh, the viewer read, cross-tab sync, and every way a session ends. The core session store (`viewer`, the rules, `isAuth`) is real, because `isAuth` derives from a held session and a viewer. Only `@api` is mocked, at the network boundary.

## Key elements
- **`viewOf(tenant, overrides)`**: builds a `GET /account` answer with the given tenant rules. It defaults to `role: 'customer'` and validates the body against `schemas.GetAccountResponse` via `contractBody`.
- **Mocks** (`getAccountMock`, `refreshTokenMock`, `getConfigMock`, `logoutMock`, `logoutAllMock`): deliberately untyped `vi.fn()`s. They back the `vi.mock('@api', ...)` factory, which forwards `getAccount`, `getConfig`, `refreshToken`, `logout` and `logoutAll`. `touchSession` is stubbed to resolve with a current `lastActiveAt`.
- **Dynamic imports**: `useSessionStore` and `useCredentialStore` are imported after the mocks are set. The account `module.ts` is imported too, and `wireSessionCredential(accountModule.session)` wires it into the core as the app does.
- **`signedIn()`**: sets a token and a viewer, which `isAuth` requires, and returns the credential store.
- **`cookieJar()`**: reads `document.cookie` into a plain map.
- **Global `beforeEach`**: creates a fresh Pinia, calls `resetConfig()` and `vi.clearAllMocks()`, and sets default resolved values for `getAccount`, `logout` and `logoutAll`.
- **`describe('setAccessToken …')`**:
  - It writes no `isAuth` cookie, because the backend sets that.
  - The `rememberMe` marker is set only when remember is chosen, and it persists across a refresh that doesn't pass `remember`.
  - A later login with `remember` false doesn't start a marker.
  - The marker lasts as long as the server's longest lifetime tier (14 days for the 1,209,600 s tier).
  - A nested block checks that the `Secure` attribute is appended over `https:` and absent over `http:`.
- **`describe('loadViewer')`**:
  - It projects `thumbnailUrl`, `imageUrl` and `verified` (from `verifiedAt`) into the viewer.
  - It takes the tenant rules from the same `GET /account` answer. The visible excerpt ends partway through that case.

## Relationships
- `tests/support/unit/orval-fixture-schema.ts` provides `contractBody`, which checks fixtures against the generated schema.
- `tests/support/unit/fixtures-account.ts` provides `anAccount`.
- `tests/support/unit/account-view.ts` provides `accountView`, which builds the account payload together with the tenant rules.
- `tests/support/unit/fixtures.ts` provides `aProblem`.
- `tests/support/unit/config-answer.ts` provides `configAnswer`.
- `tests/support/stub.ts` provides `asStub`.
- `tests/support/unit/fake-session.ts` provides `wireSessionCredential`, which attaches the account module's session wiring to the core session.
- The spec also uses `@guebbit/js-toolkit` cookie helpers (`setCookie`, `deleteCookie`).
- The visible portion doesn't use every one of these imports.

## Notes
- jsdom keeps `document.cookie` across tests in the file. The `setAccessToken` block therefore calls `clearSession()` in its `beforeEach` to remove cookies that `signedIn()` set earlier.
- jsdom enforces `Secure` against its real http origin. The `Secure` tests therefore spy on `Document.prototype.cookie`'s setter, forward to the native setter, and inspect the raw strings written. They use `vi.stubGlobal('location', ...)` to change the scheme.
- The mock factory carries per-line `no-unsafe-return` eslint disables on purpose, because the mocks are untyped.

---
source: src/modules/account/tests/locale-preference.spec.ts
source_sha256: 4ff0eb437921ede98496b3c72be4d56658435f62004360dda6bae9364d2f7450
context_sha256: 9bbae0a396a74c7e425b17a7461f42830fcaf19775adbea740ae9e9b81946f8e
generated_at: 2026-12-14T10:21:51.853563+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/locale-preference.spec.ts

## Purpose
Vitest unit tests for `persistLocalePreference` (`src/modules/account/locale-preference.ts`), which writes a visitor's chosen language to their account. Every case asserts one claim: choosing a language always succeeds, whatever the account endpoint does. This is why `AppLanguageSwitcher` doesn't need to know about sessions.

## Key elements
- `updateAccountMock`: an untyped `vi.fn()` standing in for `updateAccount` from `@api`. It is untyped because the per-case fixture shapes would be rejected by the generated types. `vi.mock('@api', ...)` forwards `updateAccount` calls to it.
- `persistLocalePreference` and `useSessionStore`: both are dynamically imported after the mocks are set up. Only `@api` is mocked.
- `signedIn()`: helper that calls `signInForTest()` and then `store.setViewer({ id: '1', email: 'a@b.c', role: 'customer' })`. `isAuth` needs both a held session and a viewer.
- `beforeEach`: installs a fresh Pinia, clears mocks, and makes `updateAccountMock` resolve with `contractResponse(schemas.UpdateAccountResponse, anAccount())`.
- Test cases:
  - A signed-in visitor: `updateAccount` is called with `{ locale: 'it' }`.
  - A guest: no API call, since an anonymous `PATCH /account` would answer 401.
  - A session with no viewer (restored but not yet identified): no API call.
  - A rejected write: the promise still resolves (`toBeUndefined`) instead of rejecting.
  - The happy path: also resolves with nothing (`toBeUndefined`), so a caller that doesn't await it is safe.

## Relationships
- `tests/support/unit/fake-session.ts`: provides `signInForTest()`, which puts a held session into the real session store.
- `tests/support/unit/fixtures-account.ts`: provides `anAccount()`, the account fixture used in the default mock response.
- `tests/support/unit/orval-fixture-schema.ts`: provides `contractResponse()`, which shapes the default mock response.

## Notes
- The session store is deliberately not stubbed. The held session acts as the test credential, and stubbing the store would test the stub.
- The switcher calls `persistLocalePreference` without awaiting it, so any escaping rejection would show up as an unhandled rejection on a page that switched language correctly.
- The guest rule belongs to the preference function itself, not to the button.

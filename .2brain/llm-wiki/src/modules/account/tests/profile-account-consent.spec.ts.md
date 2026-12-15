---
source: src/modules/account/tests/profile-account-consent.spec.ts
generated_at: 2026-12-14T10:25:15.959546+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-account-consent.spec.ts

## Purpose
Vitest spec verifying that, while a user is signed in, the account's `analyticsConsent` value is the effective analytics consent. Consent buttons write to the account via `PATCH /account` rather than the guest cookie, and logging out returns the banner to cookie-based consent. Only the HTTP transport is mocked. The consent, profile, auth and session stores are real.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire modules into the core before the stores are used.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a function that looks up a canned response in `responses` by `"METHOD url"` and passes it through `parseOrvalFixture`.
- `responses`: per-test map of canned responses. `beforeEach` resets it to a login token and a `PATCH /account` result.
- `USER`: base account record. Each test adds `analyticsConsent` to it.
- `patchBodies()`: collects the `data` of every `PATCH` call the mocked `orvalMutator` received, so tests can assert the exact account writes.
- `signInHolding(analyticsConsent?)`: sets `GET /account` to an `accountView` with the given consent, logs in through the real auth store, then calls `fetchProfile(true)`. `undefined` means the account was never asked.
- `beforeEach`: creates a fresh Pinia, clears mocks, stubs `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC`, and deletes the `analyticsConsent` cookie.
- Test cases in `describe('the account answer while signed in')`:
  - The banner is hidden when the account has an answer and the cookie is unknown.
  - The banner is shown when neither the account nor the cookie has an answer.
  - Withdrawing (`reopen()` then `deny()`) sends `PATCH {analyticsConsent:false}` and leaves no cookie.
  - Granting for an account that never answered sends `PATCH {analyticsConsent:true}` and leaves no cookie.
  - After `logout()`, `effective` is `'unknown'` and `promptOpen` is `true`.
  - A guest `grant()` sets the cookie to `'granted'` and makes no PATCH calls.

## Relationships
- `src/infrastructure/http/index.ts`: supplies `orvalMutator`, which is mocked here and also used to inspect the recorded calls.
- `src/modules/account/stores/auth.ts`: `useAccountAuthStore` provides the real `login` and `logout` used to enter and leave the signed-in state.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore` provides `fetchProfile(true)`, which loads the account record carrying `analyticsConsent`. It is instantiated even in the guest test.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates and parses each canned response per method and URL.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` does the module wiring.

## Notes
- The tests that write through the account use `vi.waitFor` because the `PATCH` and the following refetch are not awaited by `grant()` or `deny()`.
- The unit under test is `useAnalyticsConsentStore` (`promptOpen`, `effective`, `grant`, `deny`, `reopen`), imported from `@/infrastructure/analytics-consent.ts`.
- The guest cookie is read and cleared with `getCookie` and `deleteCookie` from `@guebbit/js-toolkit`.
- Cookie and env state are reset in `beforeEach`, so tests are independent of each other.

---
source: src/modules/account/tests/profile-account-consent.spec.ts
source_sha256: c24c88bd13cfc9cfba496760d9e65ac904aaf336bd0d90f50f27b4819caa5f92
context_sha256: da8243f1c431a722e38696c3350487eeac2cfa8dfa3342386d0eda3cef85e8ef
generated_at: 2026-12-24T23:34:54.811708+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-account-consent.spec.ts

## Purpose
Vitest spec verifying that, while a user is signed in, the account's analytics-consent answer is the effective one. The consent buttons write to the account (`PATCH /account`) and never to the guest cookie, and logging out hands the banner back to the cookie. Only the HTTP transport is mocked. The consent, profile, auth and session stores are real.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the modules into the core before any test runs.
- `USER`: a base account record (`u1`, `ada`, `customer`). Each test adds `analyticsConsent`.
- `responses`: a per-test map of canned responses keyed by `"METHOD /url"`. It is reset in `beforeEach` with defaults for `POST /account/login` (a token) and `PATCH /account`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a function that looks up `responses[key]` and passes it through `parseOrvalFixture`.
- `patchBodies()`: returns the `data` of every recorded `PATCH` call to the transport mock, in order.
- `signInHolding(analyticsConsent?)`: sets the `GET /account` response using `accountView`, then really logs in through the auth store and calls `fetchProfile(true)`. `undefined` means the account was never asked.
- `beforeEach`: creates a fresh Pinia, clears mocks, stubs the `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC` env vars, and deletes the `analyticsConsent` cookie.
- Test cases, in `describe('the account answer while signed in')`:
  - The banner is hidden when the account holds an answer and the cookie is unknown.
  - The banner is shown when neither the account nor the cookie holds an answer.
  - Denying sends `PATCH {analyticsConsent:false}`, `effective` becomes `denied`, and no cookie is set.
  - Granting for an account that never answered sends `PATCH {analyticsConsent:true}`, closes the prompt, and sets no cookie.
  - After logout, `effective` is `unknown` and the prompt is open.
  - A guest `grant()` sets the cookie to `granted` and sends no PATCH.

## Relationships
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked as the only transport. Tests inspect its calls to assert which requests were sent.
- `src/modules/account/stores/auth.ts`: `useAccountAuthStore` provides the real `login` and `logout` used to enter and leave the signed-in state.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore` provides `fetchProfile`. The profile store is instantiated so the consent store can follow it.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` sets up the module wiring.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates the canned responses against the schema for the request's method and URL.
- `tests/support/unit/account-view.ts`: `accountView` builds the account payload returned for `GET /account`.

## Notes
- The store under test, `useAnalyticsConsentStore`, is imported from `@/infrastructure/analytics-consent.ts`. It is not one of the graph neighbors listed above.
- The tests are promise-chained rather than `async`/`await`. Asserts on the asynchronous PATCH use `vi.waitFor`.
- `signInHolding(true)` followed by `reopen()` and `deny()` is how the withdrawal test gets from an answered state to a changed answer.
- Cookie state lives outside Pinia. `deleteCookie('analyticsConsent')` in `beforeEach` keeps the tests isolated.

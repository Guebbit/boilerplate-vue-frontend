---
source: src/modules/account/tests/profile-account-consent.spec.ts
generated_at: 2026-12-19T06:15:23.580727+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-account-consent.spec.ts

## Purpose
Vitest spec verifying that while a user is signed in, the account's analytics-consent answer is the effective one. The consent buttons write to the account (`PATCH /account`) and never to the guest cookie, and logging out hands the banner back to the cookie. Only the HTTP transport is mocked. The consent, profile, auth and session stores are real.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the modules into core before the stores are used.
- `vi.mock('@/infrastructure/http', ...)`: replaces `orvalMutator`. It looks up a canned response in `responses` by `METHOD /url` and returns it through `parseOrvalFixture`.
- `responses`: per-test map of canned responses. `beforeEach` resets it with defaults for `POST /account/login` (a token) and `PATCH /account`.
- `USER`: base account record. `analyticsConsent` is added per test.
- `patchBodies()`: returns the `data` of every `PATCH` call the mocked `orvalMutator` received, in order.
- `signInHolding(analyticsConsent?)`: sets `GET /account` through `accountView`, then logs in through the real auth store and calls `fetchProfile(true)`. Passing `undefined` means the account was never asked.
- `beforeEach`: creates a fresh Pinia, clears mocks, stubs the `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC` env vars, and deletes the `analyticsConsent` cookie.
- Test cases:
  - The banner is hidden when the account holds an answer and the cookie is unknown.
  - The banner is shown when neither holds an answer.
  - `deny()` sends `PATCH {analyticsConsent: false}`, `effective` becomes `'denied'`, and no cookie is set.
  - `grant()` sends `PATCH {analyticsConsent: true}`, closes the prompt, and sets no cookie.
  - After `logout()`, `effective` is `'unknown'` and `promptOpen` is true.
  - As a guest, `grant()` writes the cookie as `'granted'` and sends no PATCH.

## Relationships
- `src/infrastructure/http/index.ts`: its `orvalMutator` is the mocked transport. Tests inspect its calls to see which requests were made.
- `src/modules/account/stores/auth.ts`: `useAccountAuthStore` supplies the real `login` and `logout`.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore` supplies the real `fetchProfile`. The store is instantiated explicitly, including in the guest test.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` sets up module wiring.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates the canned responses against the schema for the given method and URL.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.

## Notes
- The store under test, `useAnalyticsConsentStore`, is imported from `@/infrastructure/analytics-consent.ts`. The tests read `effective` and `promptOpen` and call `reopen()`, `deny()` and `grant()` on it. They use `vi.waitFor` to wait for the asynchronous `PATCH` and the resulting state.
- The cookie is read and deleted with `getCookie` and `deleteCookie` from `@guebbit/js-toolkit`.
- A test that changes the next `GET /account` response must do so before triggering the action, because the mock reads `responses` at call time.

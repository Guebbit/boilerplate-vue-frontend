---
source: src/modules/account/tests/profile-guest-consent-sync.spec.ts
generated_at: 2026-12-14T10:26:34.501338+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-guest-consent-sync.spec.ts

## Purpose
Vitest suite for the login-time consent sync. When a guest has answered the analytics consent banner and then authenticates into an account with no `analyticsConsent` value, the guest's choice is saved with `PATCH /account`, once. Only the HTTP transport is mocked. The guest choice itself goes through the real `useAnalyticsConsentStore`.

## Key elements
- `wireModulesIntoCore()`: called at module load to set up module wiring for the tests.
- `NEVER_ASKED_USER`: fixture user with no `analyticsConsent` key, the only shape that can trigger a sync.
- `responses`: record of canned responses keyed by `METHOD /url`. It is reset in `beforeEach` with `GET /account` returning `accountView(NEVER_ASKED_USER)` and `PATCH /account` returning the user with `analyticsConsent: true`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that looks up `responses` and passes the result through `parseOrvalFixture`.
- `patchBodies()`: returns the `data` of every `PATCH` call the mocked `orvalMutator` received, in order.
- `beforeEach`: sets a fresh Pinia, clears mocks, and deletes the `analyticsConsent` cookie with `deleteCookie` from `@guebbit/js-toolkit`.
- Test cases, all driven by `useAccountProfileStore().fetchProfile(true)`:
  - No PATCH when neither Umami nor Faro is configured, even with a granted guest cookie.
  - No PATCH when the guest never answered the banner.
  - No PATCH when the account already has `analyticsConsent: false`.
  - `grant()` produces a PATCH body of `{ analyticsConsent: true }`.
  - `deny()` produces a PATCH body of `{ analyticsConsent: false }`.
  - Two successive `fetchProfile(true)` calls on one store produce exactly one PATCH.

## Relationships
- `src/infrastructure/http/index.ts`: its `orvalMutator` export is mocked here. Tests inspect the calls it receives.
- `src/modules/account/stores/profile.ts`: provides `useAccountProfileStore`, the unit under test.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` parses the canned responses inside the mock.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore` is called once at import time.

## Notes
- The real `useAnalyticsConsentStore` (imported from `@/infrastructure/analytics-consent.ts`) sets the guest choice via `grant()` and `deny()`.
- The tests turn the sync's configuration on or off with `vi.stubEnv`. `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC` enable it. Empty `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` disable it. The file does not unstub env vars itself.
- jsdom keeps `document.cookie` for the whole file, not per test. That is why `beforeEach` clears the cookie explicitly.
- The "never answered" test relies on the consent store's default choice being `'unknown'`, with no cookie set.
- The transport mock builds its lookup key as `METHOD url` with the method uppercased. A test that needs a different response overrides the matching `responses` key before acting.
- A comment inside the `responses` literal in `beforeEach` describes rules fetched by `setViewer`, but no such entry is defined there.

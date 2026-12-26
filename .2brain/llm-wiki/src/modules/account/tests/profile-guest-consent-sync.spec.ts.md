---
source: src/modules/account/tests/profile-guest-consent-sync.spec.ts
source_sha256: ce08a2265f3fb9f34321834d81d929564505aec079d2ce023e3c772c34d7941b
context_sha256: 07e4b1d70726685874f840025be0aed89d1abed8ada99321aaaaf32e016ac9b3
generated_at: 2026-12-24T23:35:23.427604+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-guest-consent-sync.spec.ts

## Purpose
Vitest suite for the login-time consent sync. A guest answers the analytics consent banner and then authenticates into an account with no recorded `analyticsConsent`. The guest's choice should then be saved once via `PATCH /account`. Only the HTTP transport is mocked, as in `profile.spec.ts`. The guest choice itself goes through the real `useAnalyticsConsentStore`.

## Key elements
- **`NEVER_ASKED_USER`**: fixture user with no `analyticsConsent` key. This is the only account shape that can trigger a sync.
- **`responses`**: per-test map of canned responses, keyed by `"METHOD /url"`. `beforeEach` seeds `GET /account` (via `accountView`) and `PATCH /account`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a mock. The mock looks up `responses[key]` and runs it through `parseOrvalFixture`.
- **`patchBodies()`**: returns the `data` of every `PATCH` call the mocked `orvalMutator` received, in order.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and calls `deleteCookie('analyticsConsent')`. jsdom keeps cookies for the whole file, so the cookie has to be cleared between tests.
- **Test cases** (`fetchProfile(true)` on `useAccountProfileStore`):
  - No PATCH when neither Umami nor Faro is configured, even if the guest granted consent.
  - No PATCH when the guest never answered the banner.
  - No PATCH when the account already has `analyticsConsent: false`.
  - A granted guest choice sends `{ analyticsConsent: true }`.
  - A denied guest choice sends `{ analyticsConsent: false }`.
  - Repeated fetches in one session send only one PATCH.

## Relationships
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked here, so the profile store's requests never leave the test.
- `src/modules/account/stores/profile.ts`: the unit under test. `useAccountProfileStore().fetchProfile(true)` triggers the sync.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` checks the canned responses against the schema.
- `tests/support/unit/account-view.ts`: `accountView()` builds the `GET /account` fixture.

## Notes
- The analytics config is controlled per test with `vi.stubEnv`. The tests use `VITE_UMAMI_WEBSITE_ID` and `VITE_UMAMI_SRC`, or empty `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` to turn analytics off.
- `beforeEach` calls `vi.clearAllMocks()` but never unstubs env vars. Each test sets its own values.
- The real `useAnalyticsConsentStore` (from `@/infrastructure/analytics-consent.ts`) is left unmocked, and `deleteCookie` comes from `@guebbit/js-toolkit`.
- A stray comment inside the `responses` literal in `beforeEach` mentions rules fetched by `setViewer`. No such fixture appears in this file.

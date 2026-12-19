---
source: src/modules/account/tests/profile-guest-consent-sync.spec.ts
generated_at: 2026-12-19T06:16:05.786000+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-guest-consent-sync.spec.ts

## Purpose
Vitest suite for the login-time consent sync. A guest answers the analytics consent banner, then authenticates into an account that has never recorded a preference (`analyticsConsent` absent). That guest choice should be saved once via `PATCH /account`. Only the HTTP transport is mocked, following the pattern in `profile.spec.ts`. The guest choice itself goes through the real `useAnalyticsConsentStore`.

## Key elements
- `NEVER_ASKED_USER`: fixture user with no `analyticsConsent` key, the only shape that can trigger a sync.
- `responses`: per-test map of canned responses, keyed `METHOD /url`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator`. It looks up `responses[key]` and returns it through `parseOrvalFixture`.
- `patchBodies()`: returns the `data` of every `PATCH` call the mocked `orvalMutator` received, in order.
- `beforeEach`: sets a fresh Pinia, clears mocks, and deletes the `analyticsConsent` cookie with `deleteCookie` from `@guebbit/js-toolkit`. It resets `responses` to `GET /account` (via `accountView`) and `PATCH /account`.
- Test cases in `describe('the guest-consent sync')`:
  - No PATCH when neither `VITE_UMAMI_WEBSITE_ID` nor `VITE_FARO_URL` is configured, even if the guest granted consent.
  - No PATCH when the guest never answered the banner.
  - No PATCH when the account already has its own `analyticsConsent` (here `false`).
  - A granted guest choice sends `{ analyticsConsent: true }`.
  - A denied guest choice sends `{ analyticsConsent: false }`.
  - Two consecutive `fetchProfile(true)` calls produce exactly one PATCH.

## Relationships
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore().fetchProfile(true)` is the code under test. The sync is triggered through it.
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, so no real network calls are made, and the mock's calls are inspected.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` runs the canned responses through a schema check inside the mock.
- `tests/support/unit/account-view.ts`: `accountView(...)` builds the `GET /account` response.

## Notes
- Environment is controlled with `vi.stubEnv` (`VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_SRC`, `VITE_FARO_URL`). The tests do not call `vi.unstubAllEnvs`, and `vi.clearAllMocks` does not reset stubbed env values.
- jsdom keeps cookies for the whole file, so the `beforeEach` cookie reset is what makes the guest choice start as "unknown".
- The real `useAnalyticsConsentStore` (from `@/infrastructure/analytics-consent.ts`) is used unmocked to set the guest choice.
- A stray comment about the rules `setViewer` fetches sits inside the `responses` literal. No such response key is defined there.

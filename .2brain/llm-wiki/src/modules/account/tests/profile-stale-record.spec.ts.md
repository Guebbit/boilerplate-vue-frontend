---
source: src/modules/account/tests/profile-stale-record.spec.ts
source_sha256: d9ac9934911274424456a8086e536b6172d4fe6523bf3df57de5e741ccb7e58c
context_sha256: 660ad83d8176d7e9d843c7a7366df7130d2f1b7a4f887bdf5e612ca69c693756
generated_at: 2026-12-14T10:27:32.060485+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-stale-record.spec.ts

## Purpose
Vitest spec for the `Profile` view's behavior when a profile save is rejected with HTTP 412 (the record changed on another device or tab since the page loaded it). It checks that the form warns in place, offers a "reload latest" action, and re-reads `GET /account` when that action is pressed. It lives in its own file because `profile-page.spec.ts` uses an `orvalMutator` mock that answers every PATCH with a success and is shared by all of its cases.

## Key elements
- `router`: the real app router, built from `collectModuleRoutes(enabledModules)` under `/:locale`, so child panels can resolve links.
- `USER`: the account record that `GET /account` returns.
- `PRECONDITION_FAILED`: a 412 problem envelope built with `aProblem`, with code `PRECONDITION_FAILED`. It matches the reject envelope that `onResponseReject` builds.
- `profileReads()`: counts mocked `orvalMutator` calls that were `GET /account`.
- `mockRefusedPatch()`: makes `orvalMutator` reject every `PATCH` with the 412 and resolve every other request with a fixture of `accountView(USER, [])`, run through `parseOrvalFixture`.
- `submitRefused()`: mounts the real `Profile` view with the seven sibling panels stubbed (avatar, password change, two-factor, connected accounts, sessions, export data, delete account). It ticks the `profile-analytics-consent` checkbox, submits the form and returns the wrapper after `flushPromises`.
- `beforeEach`: sets up a fresh Pinia, resets the `orvalMutator` mock, loads the `en` locale and navigates to `/en/profile`.
- Tests, under `describe('Profile — a save answered 412')`:
  - The `profile-form-error` alert contains the `generic.error-stale-record` text and a `warning` class, and `profile-reload-latest` is present.
  - Clicking `profile-reload-latest` adds exactly one more `GET /account` call and removes the reload button. The test title also says the warning is cleared and that the read goes past the store cache, but the assertions check only the extra read and the button's absence.

## Relationships
- `src/modules/account/views/Profile.vue`: the component under test, mounted in full.
- `src/infrastructure/http/index.ts`: its `orvalMutator` export is replaced with a mock function in the file's module mock of `@/infrastructure/http`. This mock is how requests are simulated.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time, before the mock and router setup.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` shapes the mocked read responses by method and URL.
- `tests/support/unit/fixtures.ts`: supplies `aProblem` for the 412 envelope.
- `tests/support/unit/account-view.ts`: `accountView` builds the account payload from `USER`.

## Notes
- The mocked rejection is a plain envelope object, not an `Error`. An ESLint disable comment on the `Promise.reject` call notes that this envelope is the client's rejection contract.
- The tests chain promises with `.then` and `flushPromises` instead of using `async`/`await`.
- The submit step sets `analyticsConsent` to `true`, although the doc comment for `submitRefused` says it edits the username.

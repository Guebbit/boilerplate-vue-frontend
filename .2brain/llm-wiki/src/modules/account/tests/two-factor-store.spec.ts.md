---
source: src/modules/account/tests/two-factor-store.spec.ts
source_sha256: 35583febbc5bfc0f04c8ac95eb31a79676a2d7d9042522cce37bf7f2569af1c9
context_sha256: 06e4fe70128315e8dd94242bc2f5032bf9450af436d1166e3c76aa4a633455d6
generated_at: 2026-12-14T10:31:21.181286+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-store.spec.ts

## Purpose
Unit tests for `useAccountTwoFactorStore()`. They cover the enrollment machine (setup → confirm → backup codes), the login-time challenge (send → submit, adopting the session on success), the `resendAfter` countdown, and a 429 that must reach the view untouched. Only the HTTP transport is mocked, the same pattern as `sessions.spec.ts` and `auth-session.spec.ts`.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a mock that looks up a canned response in `responses`, keyed by `"METHOD /url"`.
  - A normal entry is passed through `parseOrvalFixture(method, url, entry)` and resolves.
  - An entry shaped `{ __reject }` (detected by `isRejectWith`) rejects with the plain object, simulating the API's reject envelope.
- **`responses`**: the per-test canned-response table. `beforeEach` resets it with `GET /account/2fa` set to `STATUS_OFF` and `GET /account` set to an `accountView(...)` for user `ada`. It also installs a fresh Pinia and clears mocks.
- **`requestedUrls()`**: returns the URLs the mock transport saw, in call order.
- **`gateNextCall()`**: holds the next transport call open and returns a release function, so loading flags can be read mid-flight.
- **`STATUS_OFF`**: the status answer for an account with two-factor disabled.
- **`describe('fetchStatus')`**: loads `store.status`.
- **`describe('the enrollment machine')`**: covers the following.
  - `setupMethod` for a device method (`totp`) returns the secret and otpauth URI, and nothing is cached on the store.
  - `setupMethod` for a delivered method (`email`) returns the payload and starts `delivery` and `secondsUntilResend`.
  - `confirmMethod` for the first factor returns backup codes and refreshes status. For a second factor it returns no codes but a `backupCodesRemaining` count.
  - `clearSetup` resets the cooldown to 0.
  - A 429 `TWO_FACTOR_RESEND_TOO_SOON` still rejects to the caller, but first starts the cooldown from `details.retryAfter` (12).
  - A rejection with no `retryAfter` leaves the cooldown untouched.
  - `regenerateBackupCodes` returns the fresh set and refetches status.
  - `confirmMethod`, `regenerateBackupCodes`, `removeMethod` and `disableAll` still resolve when the follow-up status refresh fails with a 500, because the write itself succeeded.

## Relationships
- Subject under test is `src/modules/account/stores/two-factor.ts` (`useAccountTwoFactorStore`).
- `src/modules/account/stores/credential.ts` and `src/modules/account/stores/deletion-restore.ts` are imported alongside it (`useCredentialStore`, `useAccountDeletionRestoreStore`). Within the visible portion they are not yet exercised.
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked here and its calls are inspected through the mock.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load to wire modules into the core.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` and `contractRequest` validate canned responses against the generated API schemas (`@api/schemas`).
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds rejection payloads.
- `tests/support/unit/account-view.ts`: `accountView()` builds the `GET /account` profile.
- `tests/support/stub.ts`: `asStub` is imported for typing stubs.

## Notes
- Tests return promises (`.then`, `expect(...).rejects`) rather than using `async`/`await`.
- Several tests assert `expect(store).not.toHaveProperty('setup' | 'confirmed')`. Secrets and backup codes are deliberately returned to the caller and never cached in store state.
- Because the mock parses non-reject entries with `parseOrvalFixture`, canned responses must conform to the API contract.
- The session store fetches the caller's 2FA rules for every identified viewer, so any spec that logs someone in needs a `GET /account/2fa` answer. The default in `beforeEach` covers this.

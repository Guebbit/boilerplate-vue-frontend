---
source: tests/support/e2e/security-steps.ts
source_sha256: 16165a6218142487f233aa28790a6b68eac511f5146a61ce87a06984a0f5ae6e
context_sha256: 23cee08ac7bd7008e51edcfb77e7ae81dafa407962eb139d8fca299c6dbad75d
generated_at: 2026-12-29T06:17:53.351198+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/security-steps.ts

## Purpose
Shared Cypress step helpers for the account-security journeys (AC1, AC13, AC16, AC17, and others that import them). They cover the login form, the 2FA challenge, the backup-codes screen, password reset, and TOTP enrolment. They are plain functions over `cy` and hold no state, in the same style as `steps.ts`.

## Key elements
- `submitLoginForm(email, password)`: visits `/en/login`, fills the form and submits. It makes no assertion about the outcome, so a wrong password, a 2FA challenge and a session are all acceptable results.
- `loginToChallenge(account)`: calls `submitLoginForm`, then asserts `#two-factor-challenge-page` exists.
- `submitBackupCode(code)`: on the challenge page, switches to the backup-code field, enters the code and submits.
- `revealedBackupCodes()`: yields the trimmed texts of the `backup-codes-list` items as `string[]`.
- `dismissBackupCodes()`: ticks "confirm saved", clicks continue, and asserts the reveal screen is gone.
- `loginDeviceWith(email, password)`: runs the `deviceLogin` Cypress task against the `apiUrl` env value and yields a `Device`. It is for accounts whose password a journey has changed. `loginDevice` covers seeded accounts.
- `letTimePass(ms)`: calls `cy.travel(ms)` on the demo backend. When the `liveProfile` env value is `true`, it calls `cy.wait(ms)` instead.
- `requestReset(address)`: submits the forgot-password form at `/en/password-reset` and asserts the "If the account exists" acknowledgement.
- `submitReset(password)`: fills both password fields on the reset-confirm page and submits.
- `secretOnScreen()`: reads the base32 TOTP secret from the enrolment dialog, matching `/[2-7A-Z]{16,}/`, and fails if none is found.
- `confirmEnrolment(code)`: types a code into the enrolment dialog and confirms it.
- `enrolAuthenticatorApp()`: visits `/en/profile`, starts TOTP enrolment, confirms it with `totpCodeFor(secret, 0)`, dismisses the backup codes and asserts `two-factor-armed`. It yields the secret.

## Relationships
- Imports `totpCodeFor` and the `Device` type from `./harness`.
- `loginDeviceWith` relies on the `deviceLogin` task. `scripts/e2e/device-session.ts` is the likely implementation, but this file does not show that link.
- The journey specs under `tests/e2e/specs/journeys/` (ac1, ac2, ac4, ac13, ac16, ac17, ac21, ac22, ac24, ac25, ac26, at7, in2) and `src/modules/account/tests/e2e/two-factor.cy.ts` are consumers of these steps.
- Companion to `steps.ts`, which is referenced in the file header but not shown.

## Notes
- `letTimePass` only suits windows of a few seconds, such as a resend cooldown or a token grace period. Long jumps need `cy.travel`, which only works on the demo backend.
- `enrolAuthenticatorApp` ends the account's other sessions and keeps the current tab. It exists because a staff role grants nothing until 2FA is armed.
- Backup codes are shown once. After `dismissBackupCodes` they cannot be read again.
- The selectors use a mix of `data-test` attributes, element IDs and `[type=...]` attributes.

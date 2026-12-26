---
source: tests/support/e2e/security-steps.ts
source_sha256: 16165a6218142487f233aa28790a6b68eac511f5146a61ce87a06984a0f5ae6e
context_sha256: 99351fd32e6cfb5da3e7a7a0f5c31a34d383ace90520d3fe2187debcbf601ae1
generated_at: 2026-12-24T23:48:06.219564+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/security-steps.ts

## Purpose
Shared Cypress step helpers for the account-security journeys (AC1, AC13, AC16, AC17 and others). They cover the login form, the 2FA challenge, the backup-codes screen, password reset, and authenticator-app enrolment. They are plain functions over `cy` and hold no state of their own.

## Key elements
- `submitLoginForm(email, password)`: visits `/en/login`, fills the form and submits. It asserts nothing about the outcome, so a wrong password, a 2FA challenge or a session are all valid results.
- `loginToChallenge(account)`: calls `submitLoginForm`, then asserts the `#two-factor-challenge-page` is shown.
- `submitBackupCode(code)`: on the challenge page, switches to the backup-code field, types the code and submits.
- `revealedBackupCodes()`: yields the trimmed codes listed on the one-time reveal screen (`backup-codes-list`).
- `dismissBackupCodes()`: ticks "saved", continues, and asserts the backup-codes panel is gone.
- `loginDeviceWith(email, password)`: runs the `deviceLogin` Cypress task with `apiUrl` from `cy.env` and yields a `Device`. It is for accounts whose password a journey has changed. The doc comment names `loginDevice` as the variant for seeded accounts.
- `letTimePass(ms)`: calls `cy.travel(ms)` on the demo backend. When `liveProfile` is true, it calls `cy.wait(ms)` instead. It is meant for windows of seconds, such as a resend cooldown or a token's grace period.
- `requestReset(address)`: requests a reset link from `/en/password-reset` and asserts the enumeration-safe acknowledgement "If the account exists".
- `submitReset(password)`: fills both password fields on the reset-confirm page and submits.
- `secretOnScreen()`: reads the base32 TOTP secret from the enrolment dialog, matching `/[2-7A-Z]{16,}/` and asserting a match.
- `confirmEnrolment(code)`: types the code into the enrolment dialog and confirms.
- `enrolAuthenticatorApp()`: visits `/en/profile`, starts TOTP enrolment, confirms with `totpCodeFor(secret, 0)`, dismisses the backup codes, and asserts `two-factor-armed` exists. It yields the secret.

## Relationships
- Imports `totpCodeFor` and the `Device` type from `./harness` (`tests/support/e2e/harness.ts`).
- `loginDeviceWith` depends on a `deviceLogin` task, which is presumably registered by `scripts/e2e/device-session.ts`. The file itself only shows the task name. The `refreshDevice` and `requestAsDevice` helpers named in its docs are not defined here.
- The journey specs listed as graph neighbors consume these helpers: the `ac*`, `at7`, `in2` and `op19` specs under `tests/e2e/specs/journeys/`, and `src/modules/account/tests/e2e/two-factor.cy.ts`.

## Notes
- `enrolAuthenticatorApp` is for journeys that promote an account to staff, because a staff role grants nothing until 2FA is armed. Arming ends the account's other sessions and keeps the current tab.
- `letTimePass` behaves differently by profile. Journeys that need a long time jump use `cy.travel` directly and run on the demo backend only.
- The helpers clear fields before typing, and the email and reset fields first assert `not.be.disabled`.

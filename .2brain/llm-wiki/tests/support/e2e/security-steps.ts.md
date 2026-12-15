---
source: tests/support/e2e/security-steps.ts
source_sha256: 16165a6218142487f233aa28790a6b68eac511f5146a61ce87a06984a0f5ae6e
context_sha256: 8baa1f43ef28e96febdd20c0f39d02da97c9d03d1ef088bad4b0788d69f3e140
generated_at: 2026-12-14T11:59:49.996051+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/security-steps.ts

## Purpose
Shared Cypress step helpers for the account-security journeys (AC1, AC13, AC16, AC17 per the header comment). They cover the login form, the 2FA challenge, backup-code screens, password reset, second-device login, time passing, and authenticator-app enrolment. They are plain functions over `cy` and hold no state of their own.

## Key elements
- `submitLoginForm(email, password)`: visits `/en/login`, fills and submits the form, and asserts nothing about the outcome. A wrong password, a 2FA challenge and a session are all valid results.
- `loginToChallenge(account)`: calls `submitLoginForm`, then asserts `#two-factor-challenge-page` exists.
- `submitBackupCode(code)`: on the challenge page, switches to the backup-code field, types the code and submits.
- `revealedBackupCodes()`: yields the trimmed codes listed in `[data-test=backup-codes-list] li`.
- `dismissBackupCodes()`: ticks "confirm saved", clicks continue, and asserts the reveal screen is gone.
- `loginDeviceWith(email, password)`: runs the `deviceLogin` Cypress task with `apiUrl` from `cy.env` and yields a `Device`. Use it for accounts whose password a journey has changed. `loginDevice` covers seeded accounts.
- `letTimePass(ms)`: calls `cy.travel(ms)` unless `liveProfile` is true, in which case it calls `cy.wait(ms)`.
- `requestReset(address)`: submits the forgot-password form at `/en/password-reset` and asserts the enumeration-safe text "If the account exists".
- `submitReset(password)`: fills both password fields of the reset-confirm page and submits.
- `secretOnScreen()`: reads the base32 TOTP secret from `[data-test=two-factor-enroll-secret]`, matching `/[2-7A-Z]{16,}/`, and asserts it is found.
- `confirmEnrolment(code)`: types a code into the enrolment dialog and confirms.
- `enrolAuthenticatorApp()`: visits `/en/profile`, adds TOTP, reads the secret, confirms with `totpCodeFor(secret, 0)`, dismisses the backup codes, and asserts the "armed" marker. It yields the secret.

## Relationships
- Imports `totpCodeFor` and the `Device` type from `tests/support/e2e/harness.ts`.
- `loginDeviceWith` calls the `deviceLogin` Cypress task. The `scripts/e2e/device-session.ts` neighbor is related through the graph, but this file does not import it.
- The journey specs (`ac1`, `ac13`, `ac16`, `ac17`, `ac2`, `ac21`, `ac22`, `ac24`, `ac25`, `at7`, `in2`, `op19`) and `src/modules/account/tests/e2e/two-factor.cy.ts` are neighbors in the dependency graph. They are presumably consumers of these steps.

## Notes
- `submitLoginForm` deliberately makes no assertion about where the login leads.
- `letTimePass` suits windows of seconds that both the demo and live profiles have. The doc comment says longer jumps need `cy.travel` and are demo-only.
- `enrolAuthenticatorApp` ends the account's other sessions and keeps the current tab. A staff role grants nothing until an authenticator is armed, so journeys that promote someone walk this as them.
- Backup codes are shown only once, and dismissing the reveal screen discards them.
- Most inputs are cleared and then typed in separate `cy` commands. Several steps first assert the field is not disabled.
- Routes use the hardcoded `/en/` locale.

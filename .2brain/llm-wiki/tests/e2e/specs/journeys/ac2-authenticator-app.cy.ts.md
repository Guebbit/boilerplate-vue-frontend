---
source: tests/e2e/specs/journeys/ac2-authenticator-app.cy.ts
source_sha256: 1410a79175a6613d02efaed8910efe96c7b15b0bd9e2d2472fa9ef2ec241ca41
context_sha256: 72c3f663b8ee6e2b7c39ecad0d51d5c2a1f5c94ec1db0f0c1036d19597b847f0
generated_at: 2026-12-14T11:45:05.679397+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac2-authenticator-app.cy.ts

## Purpose
Cypress end-to-end journey "AC2 · An authenticator app" for TOTP two-factor authentication. It covers enrolling an authenticator from the on-screen secret, signing in with a code, replacing the authenticator with a backup code (the lost-phone route), and turning 2FA off. It requires the `account` module (`// requires-module: account`) and runs on both profiles. Only the mail case needs a mailbox.

## Key elements
- `ONE_STEP_MS` (31,000 ms): a real wait longer than one TOTP step, so the next code is newer than the last one used.
- `signInWithCode(account, code)`: calls `loginToChallenge`, types the code into the challenge form, and submits.
- Test 1, the full journey:
  - Signs in on this tab and on another device (`loginDevice`).
  - Adds an authenticator and reads the secret.
  - A wrong code (`000000`) is refused, then the right one arms 2FA and shows the backup codes.
  - Arming ends the other device's session (`refreshDevice` returns 401) and keeps this tab.
  - At login, a wrong code is refused and a right one signs in.
  - Replaces the authenticator, proved with `backupCodes[0]`, and checks the new secret differs from the first.
  - The old app's code is rejected and the new app's code works.
  - After the wait, disables 2FA with a code from the new app, then checks that login asks for no code.
- Test 2: starts a replace, proves it with a backup code, then cancels with `two-factor-enroll-cancel`. The old authenticator still signs in, so nothing was disarmed.
- Test 3: skipped unless a mailbox exists (`cy.skipUnlessMailbox()`). Signing in with a backup code mails the owner. The test waits for a mail with template `account.two-factor-backup-code-used` whose body mentions `Backup codes left: 9.`

## Relationships
- `tests/support/e2e/commands.ts`: provides `byTemplate`, used as the mail matcher. The custom `cy.*` commands used here (`restore`, `accountOf`, `loginAs`, `logout`, `step`, `skipUnlessMailbox`, `emailTo`) are presumably registered there or nearby. The file doesn't show where.
- `tests/support/e2e/harness.ts`: `loginDevice` and `refreshDevice` (the second-device session check) and `totpCodeFor` (computes a code from a secret at a step offset).
- `tests/support/e2e/security-steps.ts`: shared UI steps `confirmEnrolment`, `dismissBackupCodes`, `loginToChallenge`, `revealedBackupCodes`, `secretOnScreen`, `submitBackupCode` and `submitLoginForm`.
- `scripts/e2e/mail-message.ts`: `mailMentions`, which checks a mail's body text.
- `scripts/e2e/mail-filters.ts`: not imported directly. The `byTemplate` matcher is imported from `commands.ts`, so any link to this file is indirect.

## Notes
- Codes are computed in Cypress' Node process with the same `otplib` the backend verifies with. The backend accepts each step once and allows one step of drift either way. So later codes use offsets (`totpCodeFor(secret, 0/1/2)`), and one real `cy.wait(ONE_STEP_MS)` makes the final code fresh. That wait carries an eslint-disable for `cypress/no-unnecessary-waiting`.
- The mail check matches on body text instead of `lines`, because an inbox's `lines` holds only the code and the link.
- `beforeEach` visits `/en` and calls `cy.restore()` to reset state.

---
source: tests/e2e/specs/journeys/ac1-lost-my-phone.cy.ts
source_sha256: 90d1f2daaba7cc8be7f916cf81f78b8fe264faa33f2428861c0939c85f1bf3f0
context_sha256: d8355ee833ce23d15bf5b839cf604c57a8ecb0de7c47810f5659b7d96cc8fdf2
generated_at: 2026-12-14T11:43:42.679119+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac1-lost-my-phone.cy.ts

## Purpose
A Cypress end-to-end journey ("AC1 · I lost my phone") that checks backup-code behavior for a customer who can't reach their second factor. It verifies three things:
- Each backup code works exactly once.
- Regenerating the set invalidates every old code, used or not.
- The new codes sign in.

It starts from the seeded `twoFactor` persona, which already has email 2FA armed and five known backup codes, so no mail is read. It runs on both profiles. The file is tagged `// requires-module: account`.

## Key elements
- `PAST_SENSITIVE_MS` (1,000,000): advances the clock past the 900 s sensitive re-auth window, so changing the email address asks for fresh proof.
- `PAST_CRITICAL_MS` (400,000): advances the clock past the 300 s critical window, so account deletion asks again.
- `Persona`: interface for the account yielded by `cy.accountOf` (`email`, `password`, optional `backupCodes`).
- `codesOf(account)`: asserts the persona has at least four backup codes and returns them.
- The single `it` test, which runs these steps in order:
  1. Log in to the 2FA challenge. Sign in with the first code.
  2. Reuse the first code and expect the error. The user stays on the challenge page.
  3. Sign in with the second code.
  4. Regenerate the codes on `/en/profile`, proving identity with the third code.
  5. Check the fresh set contains none of the old codes.
  6. Confirm the unused fourth old code is rejected.
  7. Confirm a new code signs in.
  8. Demo backend only: advance the clock and check that an email change requires a re-auth dialog with password plus an OTP. Confirm the old address gets an `account.email-change-notice` mail. Then check that account deletion also asks for a code.

## Relationships
- `tests/support/e2e/commands.ts`: provides `byTemplate`, which this file imports to match the email-change notice.
- `tests/support/e2e/security-steps.ts`: provides `loginToChallenge`, `submitBackupCode`, `revealedBackupCodes` and `dismissBackupCodes`, the reusable 2FA flow steps.
- `scripts/e2e/mail-filters.ts`: the file doesn't import it directly. It is presumably related through the mail matching behind `byTemplate`.

## Notes
- The clock-travel and step-up portion runs only when `liveProfile` is not `true`, because the clock only moves on the demo backend. A live run ends after the new code signs in.
- The step-up section needs at least two fresh codes. One is used for the sign-in and the other for the re-auth.
- The regeneration step spends the third code and the sign-in steps spend the first and second. The fourth is deliberately left unused to prove that unused old codes are also dead.
- Each test starts with `cy.visit('/en')` followed by `cy.restore()`, which resets state.

---
source: src/modules/account/tests/e2e/two-factor.cy.ts
source_sha256: 50c73822b9ec62df01077bc530725cb7ca446e1a8f5f7e2aee911c4130007c88
context_sha256: 963e3c1555ddca73bfe7d599d15811c65b6586decf1fe5272f2f3b4f0a9de4c6
generated_at: 2026-12-14T10:20:43.638608+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/two-factor.cy.ts

## Purpose
Cypress end-to-end spec for the account module's two-factor authentication (2FA) flow. It enrolls email as a second factor, signs out, signs back in through the challenge using a code read from the mailbox, and removes the factor. It also covers wrong-code refusal and backup-code regeneration.

## Key elements
- `describe('Two-factor authentication')`: the suite. `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
- **Test 1, enroll and mailed code:**
  - Enrolls email with `cy.enrollEmailTwoFactor`.
  - Checks the armed indicator and the remove button.
  - Logs out and logs in again, expecting `/login/2fa`.
  - Sends the code and asserts the mail template is `account.two-factor-code`.
  - Types the mailed code, then confirms the home and profile pages load.
- **Test 2, wrong code:** submits `000000` and verifies the user stays on the challenge page and `/login/2fa`.
- **Test 3, regenerate backup codes:**
  - Enrolls by hand to capture the first backup code.
  - Regenerates the codes, proving it with that saved code.
  - Verifies a different first code is shown once.
  - Logs out and shows the old code is rejected, via `loginToChallenge` and `submitBackupCode`, with a non-empty submit error.
- **Test 4, remove last factor:** enrolls by hand, removes the email factor proving it with a backup code, then verifies the next login goes straight to `#home-page` with no challenge.

## Relationships
- `tests/support/e2e/scenario.ts`: provides `seedAccount('user')`, which supplies the email and password used throughout.
- `tests/support/e2e/commands.ts`: provides `expectMailTemplate`, which Test 1 uses to assert the login-challenge mail template. The file also relies on custom `cy.*` commands (`restore`, `loginAs`, `logout`, `skipUnlessMailbox`, `enrollEmailTwoFactor`, `emailTo`, `typeMailedTwoFactorCode`). Their definitions are not visible here, so I assume they live in the support layer.
- `tests/support/e2e/security-steps.ts`: provides `loginToChallenge` and `submitBackupCode`, used in Test 3.

## Notes
- Every test begins with `cy.skipUnlessMailbox()`. Per the header, this skips only a live run that has no Mailpit to read. `cy.emailTo` reads the demo outbox or, live, the Mailpit inbox.
- The mail template is asserted only in Test 1. This is deliberate, so other code reads don't restate it.
- Tests 3 and 4 enroll manually instead of using `cy.enrollEmailTwoFactor`. They need a backup code, which is shown only once, and the shared command dismisses that screen without exposing the codes.
- Selectors use `data-test` attributes, plus page ids such as `#two-factor-challenge-page`, `#home-page` and `#profile-page`.
- The test routes are hardcoded to the `/en` locale.

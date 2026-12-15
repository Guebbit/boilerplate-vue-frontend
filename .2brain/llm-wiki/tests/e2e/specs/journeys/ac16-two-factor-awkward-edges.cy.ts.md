---
source: tests/e2e/specs/journeys/ac16-two-factor-awkward-edges.cy.ts
source_sha256: 4147400e443d417934aa67323e81e1436b845ba9a116c433b525b6f4d1e96426
context_sha256: d9f2d809bdd6ea8e5b8eeb40a8a3b1f08691766ccc53a1e3872b3fc90a2d1930
generated_at: 2026-12-14T11:44:32.238466+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac16-two-factor-awkward-edges.cy.ts

## Purpose
A Cypress end-to-end journey (AC16) covering the awkward edges of two-factor authentication. These are an unverified account being refused 2FA setup, no Replace button on an armed email method, the login challenge's resend countdown and five-guess limit, an expired challenge, disabling email-only 2FA with a mailed code, and a step-up prompt that mails itself a code. The file is tagged `// requires-module: account` and needs a mailbox for the verification link and every code.

## Key elements
- **Constants**: `EMAIL` and `PASSWORD` for the test customer. `PAST_RESEND_COOLDOWN_MS` (31 s), `GUESSES_ALLOWED` (5), `PAST_SENSITIVE_MS` (1,000,000 ms, past the 900 s sensitive window) and `PAST_CHALLENGE_MS` (11 min, past the challenge's 10-minute life).
- **`armEmailFromPanel(mintsBackupCodes)`**: on the profile panel, adds email 2FA, types the mailed code and confirms. If the account has no backup codes yet, it dismisses the freshly revealed set. It then asserts the armed state.
- **`verifyAndArmEmail()`**: logs out, opens the mailed verification link, submits verify, signs in again, visits `/en/profile` and arms email 2FA.
- **`watchGuesses()`**: registers a single `cy.intercept` on `POST **/account/login/2fa` aliased `guess`. It is called once because re-registering under the same alias made `cy.wait` pick up an earlier guess's response.
- **`guess(expectedStatus)`**: types `000000`, submits, and waits on `@guess` for the expected status.
- **`expectChangeNoticeMailed(address)`**: checks the `account.two-factor-changed` mail. It skips the check when `liveProfile` is true, because only the demo outbox records templates.
- **Test 1**: walks the flow in this order:
  - The unverified account sees `two-factor-unavailable` and no add-email button.
  - It verifies and arms email 2FA, and no Replace button appears.
  - It lets the resend cooldown pass.
  - At login it sends a code, and the resend button is disabled with an "s" countdown.
  - Five guesses return 422 and the sixth returns 429.
  - The locked-out page offers only a way back to login.
  - A fresh login gets a challenge, and the browser clock is advanced past its life. Submit is then disabled and back-to-login is still offered.
  - The account logs in with a mailed code and disables all 2FA through a code prompt that has "send".
  - The change notice is checked.
- **Test 2** (mailbox and demo only): after `cy.travel` past the sensitive window, an email change opens the reauth dialog. "Email me a code" stays disabled until the password is entered. The password plus the mailed code then completes the change, and a pending-email notice appears.

## Relationships
- `tests/support/e2e/steps.ts`: provides `signUp` and `signInWith`.
- `tests/support/e2e/commands.ts`: provides `mailedLinkUrl`, used to turn a mailed message into the verification URL.
- `tests/support/e2e/security-steps.ts`: provides `dismissBackupCodes`, `letTimePass` and `submitLoginForm`.

## Notes
- Not covered: an email-only user turning 2FA off without spending a backup code. The header says the prompt has no "send code" and no endpoint sends one to a signed-in session, so that journey waits on a contract change (JB17). Test 1 does cover disabling email-only 2FA through the prompt's send button.
- The file also calls custom Cypress commands (`cy.emailTo`, `cy.typeMailedTwoFactorCode`, `cy.restore`, `cy.logout`, `cy.step`, `cy.travel`, `cy.skipUnlessMailbox`, `cy.skipUnlessDemo`). It doesn't import them or show where they are defined.
- The browser clock is faked with `cy.clock(Date.now(), ['Date'])` inside `cy.then`. A bare `Date.now()` would be read at queue time and the tick would not pass the challenge. The clock is restored afterwards because later steps sign in for real.
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Test 2 is skipped unless both a mailbox and the demo profile are available.

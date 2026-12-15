---
source: tests/e2e/specs/journeys/ac24-someone-is-guessing-my-codes.cy.ts
source_sha256: 8bb5385328315e7c7fa22e4cf4cdbfc87fe56521d063fbef0245d3517c95edfc
context_sha256: d8355ee833ce23d15bf5b839cf604c57a8ecb0de7c47810f5659b7d96cc8fdf2
generated_at: 2026-12-14T11:46:08.177716+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac24-someone-is-guessing-my-codes.cy.ts

## Purpose
Cypress journey for AC24, "Someone is guessing my codes". It checks that each login 2FA challenge tolerates five wrong guesses. It also checks that the account tolerates ten wrong guesses across challenges. The tenth wrong guess sets a 15-minute lock and mails the owner. While the lock holds, even a right code is refused, and a password reset lifts it. The file is tagged `// requires-module: account`. The lock's 15-minute expiry is not tested here. The backend's integration test covers it.

## Key elements
- `GUESSES_ALLOWED` (5): wrong guesses one challenge tolerates (`NODE_MFA_CHALLENGE_MAX`).
- `RESET`: the new password the reset sets.
- `LOCKED_SUBJECT`: the phrase the lock mail's subject must contain.
- `watchGuesses()`: registers `cy.intercept` aliases `@guess` (`POST **/account/login/2fa`) and `@send` (`POST **/account/login/2fa/send`). It runs once, before the first guess.
- `requestCode()`: clicks the challenge's send button and waits for `@send` to return 200. A wrong guess only counts when a real emailed code exists to compare against, so this must come first.
- `guessWrong(expectedStatus)`: types `000000`, submits, and asserts the status of `@guess`.
- `describe` block with one `it`. Its `beforeEach` visits `/en`, restores state, then visits `/en` again.

## Journey steps
The test starts from the seeded `twoFactor` persona and uses one of its backup codes. It skips unless a mailbox is available.
1. Five wrong guesses return 422, and the sixth returns 429 with the locked-out message shown.
2. A new challenge resets the per-challenge count, but the account remembers. Four more wrong guesses return 422, and the tenth overall returns 429. The page text contains "Wait".
3. The lock email arrives, and its subject contains `LOCKED_SUBJECT`.
4. A fresh login followed by the backup code returns 429, and the home page does not appear. The code is not spent.
5. A password reset (request, mailed link, `submitReset`) returns the user to the login page.
6. Logging in with the new password and the same backup code reaches `#home-page`.

## Relationships
- `tests/support/e2e/security-steps.ts`: provides the flow helpers `loginToChallenge`, `submitLoginForm`, `submitBackupCode`, `requestReset` and `submitReset`.
- `tests/support/e2e/commands.ts`: provides `byTemplate` and `mailedLinkUrl`, imported here to pick the mails by template and to extract the link from the reset mail.
- `scripts/e2e/mail-filters.ts`: not imported by this file. It is a graph neighbor, likely tied to how mails are matched. The file content doesn't confirm this.

## Notes
- A backup code proves the lock because it can be spent without reading a mailbox. The lock mail does need a mailbox read.
- The intercepts are registered once per challenge, not once per guess. The file defers to AC16 for the reason.
- The test relies on the `NODE_MFA_CHALLENGE_MAX` backend setting matching `GUESSES_ALLOWED`.

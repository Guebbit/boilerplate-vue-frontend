---
source: tests/e2e/specs/journeys/ac18-a-bot-shaped-login.antibot.cy.ts
source_sha256: 26e21bec99b97073d4cfbae9d404fcc8134acc6d61e1d0b5e1ac5852f5efdb82
context_sha256: fa94525369c4369e29e33a068cea6a8ca56221a1a6f59f3ffeca31726dc84bed
generated_at: 2026-12-14T11:44:56.626349+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac18-a-bot-shaped-login.antibot.cy.ts

## Purpose
A Cypress end-to-end journey (AC18) for the antibot shard. It checks that a login is not asked for a human check until the account's failure budget is half spent. The antibot backend pins that budget at 6, so the check comes with the fourth attempt, after three wrong passwords. It also checks that password reset and signup require the check from the start and reject a send that has no token. The file is tagged `// requires-module: account, users`.

## Key elements
- `OWNER`: a mutable `{ email, password }` placeholder. The test fills it from the seeded `secondUser` account once the story starts.
- `NEWCOMER`: a fixed signup identity. Its email is made unique with `Date.now()`.
- `attemptLogin(password)`: clears and fills the email and password fields with `OWNER`'s email and the given password, then submits the form. It does not wait for a navigation.
- The `describe` block has a `beforeEach` that visits `/en`, restores the seeded state, then visits `/en` again. Its single `it` runs the whole story in these steps:
  1. Three wrong passwords each show `login-error`, and `human-check-altcha` does not exist.
  2. The fourth wrong password makes the altcha widget appear, and the page stays on `/en/login`.
  3. `solveHumanCheck()` followed by the right password signs in. `nav-login-link` is gone, and the user is logged out.
  4. `/en/password-reset` shows the widget from the start. Submitting without a token gets a 403 and shows `password-reset-request-error`. After solving the check, the same request returns 2xx and the error is gone.
  5. `/en/signup` shows the widget from the start. Submitting without a token gets a 403 and shows `signup-error`, and the page stays on `/en/signup`. After solving the check, the signup returns 2xx and `#home-page` exists.

## Relationships
- Imports `fillSignupForm` and `solveHumanCheck` from `tests/support/e2e/steps.ts`. `solveHumanCheck` is used for the login, reset and signup checks. `fillSignupForm` fills and submits the signup form with the newcomer's credentials.

## Notes
- It runs in the antibot shard only. The login budget of 6, pinned by the antibot backend, is what puts the check at the fourth try.
- It uses the seeded second-user customer on purpose. Failures are counted per address, and no other antibot journey signs in as this account. A shared account would carry its failures into other tests. An admin can no longer create an account with a password, so there is no purpose-made account.
- All the assertions sit inside the account-lookup `.then` callback. Cypress queues commands, so code outside the callback would run before `OWNER` is filled and would read the empty placeholders.
- The reset and signup requests are intercepted as `@reset` and `@signup`. The same alias is waited on twice, once for the 403 and once for the 2xx.

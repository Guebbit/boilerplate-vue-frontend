---
source: tests/e2e/specs/journeys/op11-a-moderator-bans-a-customer.cy.ts
source_sha256: c957c8b95f0bde79e4682bd3e98e23530b3144af71dd27e19153eb54001f089e
context_sha256: bad4e72431e22a76019b2e8f6716a7ce98306932ab12224c80a22234724585fd
generated_at: 2026-12-14T11:51:58.213184+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/op11-a-moderator-bans-a-customer.cy.ts

## Purpose
A Cypress end-to-end journey (tagged `@smoke`, requires the `account` and `users` modules) that checks a moderator banning a customer through the "manage access" dialog. It verifies the ban takes effect immediately: a device the customer was already signed in on is refused on its next request, a fresh login is refused, and reactivating the account lets the customer in again.

## Key elements
- `setAccessActive(userId, active)`: visits `/en/users/<id>`, opens `user-manage-access`, checks or unchecks `user-access-active`, clicks continue, then confirms. It intercepts the POST to the user's activate/deactivate endpoint (aliased `saveAccess`) and asserts a 200 response. `active: false` bans.
- `submitCustomerLogin()`: gets the seeded `user` account, then types its email and password into `/en/login` and submits the form.
- `describe('OP11 · A moderator bans a customer')`: `beforeEach` visits `/en`, restores state, then visits `/en` again. The single test, built from step blocks, does the following:
  1. Logs the customer in on a separate device with `loginDevice('user')` and confirms `GET /account` returns 200.
  2. Logs in as moderator and bans the account.
  3. Asserts the device's next `GET /account` returns 401.
  4. Logs out and asserts a fresh customer login shows `login-error` and stays on `/login`.
  5. Logs the moderator in through the login form and answers the authenticator challenge with `answerChallengePage(totpSecret)`. Then reactivates the account.
  6. Asserts the customer can sign in again (URL leaves `/login`, `user-menu` exists).
  7. Asserts `/en/profile` lists exactly one `session-item`, so the ban left no ghost session.

## Relationships
- `tests/support/e2e/harness.ts`: provides `loginDevice`, which makes a server-side login for the customer's "other device", and `requestAsDevice`, which sends authenticated requests as that device. The page's own session stays the moderator's.
- `tests/support/e2e/login-challenge.ts`: provides `answerChallengePage`, used to complete the moderator's authenticator-code step on re-login.

## Notes
- The test relies on the backend reading the account on every request, so there is no token expiry to wait out.
- `force: true` is used when toggling the access checkbox.
- The moderator is signed in again through the form, not a helper login command, because staff sign-in requires the TOTP challenge.
- The file also uses custom Cypress commands that are not defined here: `cy.restore`, `cy.accountInRole`, `cy.accountOf`, `cy.loginAs`, `cy.logout`, `cy.step`.

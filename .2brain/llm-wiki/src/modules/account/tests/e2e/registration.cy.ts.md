---
source: src/modules/account/tests/e2e/registration.cy.ts
source_sha256: 2561980248d19aa8908c0385e791446ebbaba2f60d28363b9c48b4d26be35121
context_sha256: 0bb0c8910c1c245af69f409d0a715ae593690fc49f76f0d62c6b091e51a42c5b
generated_at: 2026-12-14T10:20:36.191423+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/registration.cy.ts

## Purpose
Cypress end-to-end spec for the account registration flow. It covers signing up (landing signed in as `unverified`), spending the emailed verification token as a guest after logging out, and proving the password gate works (wrong password refused, right one accepted). It crosses real page reloads so the account must exist server-side.

## Key elements
- `describe('Registration')` with a `beforeEach` that visits `/en`, calls `cy.restore()`, then visits `/en` again to start from a restored state.
- Test 1, "a visitor signs up, spends the emailed token as a guest, and logs in verified":
  - Signs up as `new.customer@example.com` and expects Home (`#home-page`) plus `[data-test=verify-banner]`.
  - Calls `cy.logout()`, then fetches the verification email with `cy.emailTo`.
  - Asserts the `account.verify-request` template and visits the mailed link.
  - Clicks `[data-test=verify-submit]` and expects the "Email address verified" text.
  - Logs in with a wrong password (stays on `/login`), then the right one (leaves `/login`).
  - Checks that `/en/profile` no longer shows the banner.
- Test 2, "an unverified account shows the banner until the emailed token is spent":
  - Signs up as `slow.reader@example.com`.
  - Checks the banner on Home and on `/en/profile`.
  - Clicks `[data-test=verify-resend]` and expects the button to become disabled, honoring the server's cooldown.
  - Spends the emailed token and checks the banner is gone.
- Both tests call `cy.skipUnlessMailbox()` first, so they are skipped when no mailbox is available.

## Relationships
- Imports `expectMailTemplate` and `mailedLinkUrl` from `tests/support/e2e/commands.ts`.
  - `expectMailTemplate` checks an email's template id.
  - `mailedLinkUrl` extracts the real URL from a mail.

## Notes
- The signup terms checkbox is selected with `[data-test=signup-terms-accepted] input[type=checkbox]`. A bare `[type=checkbox]` would also tick the optional `analyticsConsent` box on the same form.
- The `cy.logout()` in test 1 is deliberate. It makes the token-spending half behave as a guest would, since a mailed link may be opened on a different device.
- Signup sets session cookies via `POST /account/signup`, so there is no login step before the banner appears.
- The spec relies on custom Cypress commands (`cy.restore`, `cy.logout`, `cy.emailTo`, `cy.skipUnlessMailbox`) that are not defined or imported in this file. `cy.emailTo` reads the demo outbox or, live, Mailpit.

---
source: tests/e2e/specs/journeys/ac20-the-link-in-my-mail-went-stale.cy.ts
source_sha256: 0fe2f5869f2d3c67ce83e032326d24d23f842e8bb0b1a89bfb88c75733402084
context_sha256: 9948f77ac4417fa50845b086776789aee720e65f0c2c734610b50a2c75a98f99
generated_at: 2026-12-14T11:45:21.114895+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac20-the-link-in-my-mail-went-stale.cy.ts

## Purpose
Cypress journey "AC20 · The link in my mail went stale". It checks that mailed links expire or die on use, each showing an in-page error. It also checks that a freshly requested link works, and that an admin-created user can set a password from the setup mail. It moves the demo backend's clock with `cy.travel`, so it runs only on the demo backend (`cy.skipUnlessDemo()`). It requires the `account` and `users` modules.

## Key elements
- `PAST_AN_HOUR_MS` (2 h): past the 1 h reset window, inside the 24 h verify window.
- `PAST_A_DAY_MS` (23 h): added on top of the first jump to pass the verify window as well.
- `DOOMED_EMAIL`, `PASSWORD`, `RESET_PASSWORD`, `INVITEE_EMAIL`, `INVITEE_PASSWORD`: test fixtures.
- `followAndConfirm(link, submit)`: visits a mailed link and clicks the page's confirm button.
- `setPasswordFromLink(password, acceptTerms?)`: fills both password fields on the reset/setup page, optionally ticks the Terms checkbox, and submits.
- `requestReset(email)`: submits the public `/en/password-reset` form and waits for the "If the account exists" message.
- The single `it` runs these steps in order:
  1. Request a verify mail (unverified account) and a reset mail (`user` account), and save both links as aliases.
  2. Use an account-deletion restore link twice. The first use lands on the login page and the second shows `account-restore-error`.
  3. Travel 2 h. The reset link is refused with `password-reset-confirm-error`.
  4. Travel 23 h more. The verify link is refused with `verify-email-confirm-error`.
  5. Request a fresh verify mail and follow it. The verify banner disappears.
  6. Request a fresh reset mail and set a new password. The new password then signs in.
  7. An admin creates a user at `/en/users/create` with no password. The invitee follows the `account.setup-request` mail, sets a password with Terms accepted, and signs in.

## Relationships
- `tests/support/e2e/commands.ts`: supplies `expectMailTemplate` (asserts the mail's template name) and `mailedLinkUrl` (extracts the link from a mail).
- `tests/support/e2e/steps.ts`: supplies `signUp`, `signInWith` and `carriesAnotherLink(stale)`. The last is a mail filter that picks the newer mail whose link differs from the stale one.

## Notes
- The spec also calls custom Cypress commands (`cy.restore`, `cy.loginAs`, `cy.logout`, `cy.accountOf`, `cy.emailTo`, `cy.travel`, `cy.skipUnlessDemo`, `cy.step`). They are not imported here, so their definitions are not visible in this file.
- The windows come from the backend settings `NODE_EMAIL_VERIFY_TTL_MS` (24 h) and `NODE_PASSWORD_RESET_TTL_MS` (1 h). The deletion link's one-hour window is fixed in code.
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Restoring an account does not sign the user in. It lands on the login page.
- The deletion-restore check happens before any time travel and tests single use, not expiry.

---
source: src/modules/account/tests/e2e/password-reset.cy.ts
source_sha256: e866aaf8101d4b9a5de1c8325ee8e327dffe50a2a69e145313733795884ace62
context_sha256: 042d87f7c5980c211c21f8d60c06e1ac027158eed1a154a28b9a8639bc1cb45c
generated_at: 2026-12-14T10:20:05.911700+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/password-reset.cy.ts

## Purpose
Cypress end-to-end spec for the forgot-password flow. It reads the reset link from the email actually sent (the demo backend's outbox, or the Mailpit inbox in a live run), so it proves the mailed link is the one that works. The outcome is checked at the login form in both directions: the old password stops working and the new one works.

## Key elements
- `describe('Password reset')`: its `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Test **"the emailed link replaces the forgotten password"**:
  - Calls `cy.skipUnlessMailbox()`, so it only runs where a mailbox is available.
  - Submits the seeded `user` email on `/en/password-reset` and checks for the enumeration-safe text "If the account exists".
  - Fetches the email with `cy.emailTo(...)`, asserts it with `expectMailTemplate(email, 'account.reset-request')`, and visits `mailedLinkUrl(email)`.
  - Enters `Rewritten_Pass1!` in both password fields on the confirm page and submits. It expects to land on `#login-page`.
  - Logs in with the old seeded password and expects to stay on `/login`. It then logs in with `Rewritten_Pass1!` and expects to leave `/login` and reach `#home-page`.
- Test **"a token nobody was sent changes nothing"**:
  - Visits `/en/password-reset/confirm#token=a-token-nobody-issued` and submits a new password.
  - Expects the confirm page to remain and "Password updated successfully" not to appear.
  - Then runs `cy.loginAs('user')` and expects `#home-page`, showing the old password still works.

## Relationships
- `tests/support/e2e/scenario.ts`: provides `seedAccount('user')`, which supplies the seeded email and password used throughout.
- `tests/support/e2e/commands.ts`: provides the helpers `expectMailTemplate` and `mailedLinkUrl`, which check the mail template and extract the link URL from the email.

## Notes
- The reset token is passed in the URL fragment (`#token=...`).
- Selectors are scoped by page IDs such as `#password-reset-request-page`, `#password-reset-confirm-page`, `#login-page` and `#home-page`.
- The inputs are asserted `not.be.disabled` before typing.
- The invalid-token test does not use the mailbox, so it has no `skipUnlessMailbox` guard.

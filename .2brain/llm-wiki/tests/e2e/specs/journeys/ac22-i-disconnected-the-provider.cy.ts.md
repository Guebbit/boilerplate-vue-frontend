---
source: tests/e2e/specs/journeys/ac22-i-disconnected-the-provider.cy.ts
generated_at: 2026-12-14T11:45:52.836275+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac22-i-disconnected-the-provider.cy.ts

## Purpose
A Cypress end-to-end journey (AC22) for an account that has both a password and a connected OAuth provider, and then removes the provider. It checks the following:
- The removal asks for the password again once the fresh-login window has lapsed.
- The owner is mailed that a sign-in method was removed.
- The password still signs in.
- A reset mail says no provider is connected.
- The provider's next sign-in is refused until the owner reconnects it from a signed-in profile.

The file is tagged `// requires-module: account` and runs in demo mode only.

## Key elements
- `EMAIL`, `PASSWORD`, `RESET_PASSWORD`: the fake provider's pre-verified address, the account's original password, and the password the reset sets.
- `PAST_SENSITIVE_MS` (1,000,000 ms): the time jump passed to `cy.travel`. It goes past the 900 s sensitive window, and the access token lapses too, so a refresh comes first.
- `METHOD_NOTICE` (`account.sign-in-method-changed`): the mail template sent when a sign-in method is added or removed.
- `registerAndVerify()`: signs up with the email and password, logs out, then opens the verify-email link from the signup mail. The mail is fetched with `cy.emailTo` and opened in a guest tab, as another device would. It ends signed in at the home page.
- `signInAndConnectProvider(password)`: signs in, opens `/en/profile`, clicks the fake-provider connect button, and asserts one connected item.
- The single `it` runs the steps below. It starts with `cy.skipUnlessDemo()`. Each `cy.step` is one of the following:
  - Connect the provider, and check the "was connected" notice mail.
  - Call `cy.travel`, click remove and confirm, and get the reauth dialog.
  - Enter a wrong password, which is refused and leaves the dialog open. Then enter the right one, which shows "Provider disconnected." and the empty state.
  - Check the "was removed" notice mail.
  - Log out and in again with the password.
  - Request a reset, follow the mailed link, and submit the new password. The `account.reset-confirm` mail must mention "No Google or GitHub sign-in is connected".
  - Click the fake OAuth button on the login page. The URL gets `error=account_exists`, `#oauth-callback-page` shows, and there is no `user-menu`.
  - Sign in with the new password, check the profile is empty, and reconnect the provider.

## Relationships
- `tests/support/e2e/commands.ts`: provides `byTemplate` (a mail matcher by template name), `expectMailTemplate`, and `mailedLinkUrl` (the link inside a mail). The file also calls custom Cypress commands (`cy.restore`, `cy.logout`, `cy.emailTo`, `cy.step`, `cy.travel`, `cy.skipUnlessDemo`) without importing them.
- `tests/support/e2e/security-steps.ts`: provides the shared UI steps `submitLoginForm`, `requestReset`, and `submitReset`.
- `scripts/e2e/mail-message.ts`: provides `mailMentions`, which matches mail body text (for example "was connected" and "was removed").
- `scripts/e2e/mail-filters.ts`: not imported directly by this file.

## Notes
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again, so each run starts from a restored state.
- Mails are selected by combining `byTemplate(...)` with `mailMentions(...)`, because the same template is used for both the "connected" and "removed" notices.
- The `cy.travel` time jump moves the demo backend's clock, not the browser's. This is why the test is demo-only.

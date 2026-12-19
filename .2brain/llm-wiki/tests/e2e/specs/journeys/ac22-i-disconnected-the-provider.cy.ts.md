---
source: tests/e2e/specs/journeys/ac22-i-disconnected-the-provider.cy.ts
source_sha256: ec3319011c6e503a3da6ed7ef23422d4899f1db0b21cec0cedc1cb56d16f76e1
context_sha256: 43012dda9eb0d52ca6745e47691c2640f7da0db9c4a845ce12ae91ff5615e021
generated_at: 2026-12-19T06:28:46.844310+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac22-i-disconnected-the-provider.cy.ts

## Purpose
Cypress end-to-end journey "AC22 · I disconnected the provider". It covers an account that has both a password and a connected OAuth provider, then removes the provider. It checks that the password keeps working, that a reset mail says no provider is connected, and that the provider can no longer sign in until the owner reconnects it from a signed-in profile. It requires the `account` module and runs on the demo build only.

## Key elements
- `EMAIL`, `PASSWORD`, `RESET_PASSWORD`: the fake provider's pre-verified address, the account's original password, and the password the reset sets.
- `PAST_SENSITIVE_MS` (1,000,000): a time jump past the 900 s sensitive (fresh-login) window. The access token lapses too, so a refresh happens first.
- `METHOD_NOTICE` (`account.sign-in-method-changed`): the template of the notice mailed when a sign-in method is added or removed.
- `registerAndVerify()`: signs up with email and password, logs out, opens the verify-email link from the signup mail (as a guest, like another device), and confirms.
- `signInAndConnectProvider(password)`: logs in, opens `/en/profile`, clicks the fake provider's connect button, and expects exactly one connected item.
- A single `it` runs the whole journey, split into `cy.step` stages:
  1. Connect the provider and check the "was connected" notice mail.
  2. Jump the clock past the sensitive window. Removing the provider then opens the re-auth dialog.
  3. A wrong password is refused and the dialog stays open. The right password removes the provider ("Provider disconnected.", empty state shown).
  4. Check the "was removed" notice mail.
  5. Check the password still logs in.
  6. Request a reset, follow the mailed link, and set `RESET_PASSWORD`. The `account.reset-confirm` mail must mention "No Google or GitHub sign-in is connected".
  7. The fake provider's login redirects with `error=account_exists`, lands on `#oauth-callback-page`, and creates no session.
  8. Log in with the new password and reconnect the provider from the profile.

## Relationships
- `tests/support/e2e/commands.ts`: provides `byTemplate`, `expectMailTemplate` and `mailedLinkUrl` for finding and reading mails.
- `tests/support/e2e/security-steps.ts`: provides the shared UI steps `submitLoginForm`, `requestReset` and `submitReset`.
- `scripts/e2e/mail-message.ts`: provides `mailMentions`, used to match mail bodies, such as "was connected", "was removed" and the reset-confirm text.
- `scripts/e2e/mail-filters.ts`: the spec doesn't import it directly. Based on this file alone, no interaction can be confirmed.

## Notes
- The test skips itself unless the demo is running (`cy.skipUnlessDemo()`). The fake OAuth provider exists only in the demo, and `cy.travel` moves the demo backend's clock.
- Each test starts with `cy.restore()`, which resets the state between runs.
- The spec asserts that sign-in is never linked by email match. After the provider is removed, its next sign-in is refused instead of silently reattaching to the account.
- The spec calls custom Cypress commands (`cy.restore`, `cy.logout`, `cy.emailTo`, `cy.step`, `cy.travel`, `cy.skipUnlessDemo`) that it doesn't import.

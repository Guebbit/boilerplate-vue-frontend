---
source: tests/e2e/specs/journeys/ac13-my-password-start-to-finish.cy.ts
source_sha256: 46dd64812df00d58a2782731d7a88758c788b82400a0e2388b720fa5259eb427
context_sha256: 5ceeecef796d73aa81a5a6bfd2bbcedc074940c7d8003c50c1d6a9a81ee30d56
generated_at: 2026-12-14T11:43:58.490818+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/ac13-my-password-start-to-finish.cy.ts

## Purpose
Cypress journey spec (requires the `account` module) covering a customer's password lifecycle: changing it from the profile page and recovering it through the mailed reset link. It also covers the failure paths: breached-password warnings, wrong current password, wrong login, other devices being signed out, single-use reset links, and no information leaking for unknown addresses. It needs a mailbox, either the demo outbox or live Mailpit.

## Key elements
- `BREACHED`, `CHANGED`, `RESET`: password constants. `BREACHED` (`Password1!`) is on the backend's bundled breach list but passes the composition rules.
- `submitPasswordChange(current, next)`: clears and fills the profile's current, new and confirm fields, then clicks submit.
- `expectResetNoticeMailed(address)`: asserts the `account.reset-confirm` mail was sent. It does nothing on the live profile, because an SMTP inbox doesn't record which template a mail came from.
- `firstResetLink`: module-level variable. It holds the first reset link so the later reset mail can be told apart from it in the same inbox.
- Test 1, "a change and a reset each replace the password and sign the other devices out", follows this sequence:
  - Sign in, and also sign in a second device with `loginDevice`.
  - Try a breached new password, then a wrong current password, then a valid change.
  - After the change, check that the notice mail arrived, that the other device's refresh returns 401, and that the current tab stays signed in.
  - Check that the old password fails to log in and the new one works.
  - Request a reset, then try the breached password on the reset page, which is refused without burning the link.
  - Reset successfully, then check that the notice mail arrived, the other device's refresh returns 401, and reusing the link fails.
  - Check that the pre-reset password is dead and the reset one logs in.
  - Request another reset by calling the API directly while signed in, open that link, and confirm the reset signs the tab out.
  - Request a reset for an unknown address.
- Test 2: the signup form shows `password-breach-warning` when a breached password is typed.

## Relationships
- `tests/support/e2e/harness.ts`: provides `loginDevice` (the second session) and `refreshDevice`. "Signed out" is defined as the device's refresh answering 401.
- `tests/support/e2e/security-steps.ts`: provides the form-level steps `loginDeviceWith`, `requestReset`, `submitLoginForm` and `submitReset`.
- `tests/support/e2e/steps.ts`: provides `carriesAnotherLink`, used to pick the second reset mail out of the inbox.
- `tests/support/e2e/commands.ts`: provides the mail helpers `byTemplate`, `expectMailTemplate` and `mailedLinkUrl`.
- `scripts/e2e/mail-filters.ts`: not imported directly. It is a graph neighbor and likely relates to the mail lookup, but the file content doesn't show this.

## Notes
- The `account.password-changed` mail is checked straight after the change and before any reset is requested. `account.reset-confirm` has the same subject, and the live inbox starts empty.
- The breach refusal is asserted under the new-password field, and the message must not read "Unprocessable Entity". This checks that the API's own wording is shown.
- Live mode is detected through `cy.env(['liveProfile'])`. The API URL comes from `cy.env(['apiUrl'])`.

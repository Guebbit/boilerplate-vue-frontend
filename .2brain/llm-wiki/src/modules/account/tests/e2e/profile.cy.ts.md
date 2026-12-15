---
source: src/modules/account/tests/e2e/profile.cy.ts
generated_at: 2026-12-14T10:20:24.108967+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/profile.cy.ts

## Purpose
Cypress end-to-end specs for the self-service account surface (profile page): access control, about/permissions display, language preference, password change, sessions, email change and verification, and account deletion. It runs against the real API in its demo profile, so the specs check that the page honours backend invariants (a `current` session flag, an email change parked as `pendingEmail`). It does not re-test the backend's rules.

## Key elements
- **`describe('Profile access')`**: a guest visiting `/en/profile` lands on `#login-page` with a `continue=` param. A made-up verify-email token submitted on the public confirm route is refused, and the page stays on `#verify-email-confirm-page` with no success toast.
- **`loginFromAnotherDevice`**: helper that calls `loginDevice('user')` and asserts a token came back. It creates a second real server-side session without touching the page's own refresh cookie.
- **`describe('Profile about and permissions')`**: a customer sees a creation date (a four-digit year) and a permissions block. An `editor` sees `Note` permission rows and no `permissions-platform` group.
- **`describe('Profile self-service')`**: signs in as `user` and opens `/en/profile` before each test. Nested groups:
  - *language preference*: saving Italian switches the URL to `/it/` and the UI text. After `cy.logout()` and `cy.loginAs('user')`, the new session still lands under `/it`.
  - *password change*: a successful change through the current-password flow, using `seedAccount('user').password` and a new password that satisfies `usersPasswordSchema`. A wrong current password shows an inline `password-change-error` carrying the API's own message (not "Unprocessable Entity"), and the user stays on the profile.
  - *sessions*: with a second device, the list has 2 items and exactly one is flagged current. Revoking the non-current one leaves 1.
  - *email verification*: a verified seed account shows no `verify-banner`. An email change shows `pending-email-notice` with the new address and still no banner. A mailbox-gated test confirms the mailed link, then signs in with the new address and the unchanged password.
  - *account deletion*: gated by `cy.skipUnlessMailbox()`. It confirms the deletion dialog, lands on `#home-page` with a "locked and will be erased on" message, then reads the emailed link. The file excerpt cuts off before the end of this test.

## Relationships
- `tests/support/e2e/scenario.ts`: provides `seedAccount(...)`, used for the seeded `user` account's email and password.
- `tests/support/e2e/harness.ts`: provides `loginDevice`, used for the second-session setup.
- `tests/support/e2e/commands.ts`: provides `byTemplate`, `expectMailTemplate` and `mailedLinkUrl`. The `account.verify-request` template is checked with `expectMailTemplate`, and the emailed link is opened with `mailedLinkUrl`. Custom `cy.*` commands used in the file (`restore`, `loginAs`, `logout`, `skipUnlessMailbox`, `emailTo`) are presumably registered by the same support layer, though their definitions are not shown here.
- `scripts/e2e/mail-filters.ts`: not imported directly. The excerpt shows no direct use, so any link is probably through the mailbox helpers.

## Notes
- `byTemplate` is imported but not used in the visible portion of the file.
- Mail-dependent tests call `cy.skipUnlessMailbox()` first, so they are skipped when no mailbox is available.
- The password-change fixture must satisfy the schema, because an invalid form reveals errors rather than disabling submit.
- Tests wait for the form to be ready (`should('not.be.disabled')`, or the email field showing the seed value) before typing.
- Confirming an email change revokes all sessions on the backend, so the test proves the change by signing in again with the new address.
- The language test matches `/\/it(\/|$)/` because the Home path is `/it` with nothing after it.
- The signup-email verification flow and the "unverified account shows the banner" case are covered in a different spec, which the comments name as the owner, so they are not repeated here.

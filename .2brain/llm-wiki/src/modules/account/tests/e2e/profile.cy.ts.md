---
source: src/modules/account/tests/e2e/profile.cy.ts
source_sha256: e4b65abdef80d447544614c28b56d63461fb7a065f636eeaa1e82e6c1d36f990
context_sha256: f25b3aae89976f15db2730a805212530bf45639ed1c29160c198f1422c1b018b
generated_at: 2026-12-19T06:14:35.438819+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/e2e/profile.cy.ts

## Purpose
Cypress end-to-end specs for the self-service account page (`/en/profile`): access control, the about/permissions panels, language preference, password change, sessions, email change and verification, and account deletion. The specs run against the real API in its demo profile. They check that the page honours the backend's invariants (a `current` session flag, an email change parked as `pendingEmail`). They do not test the backend's rules themselves.

## Key elements
- **`Profile access`**
  - A guest visiting `/profile` lands on `#login-page` with a `continue=` query parameter.
  - A made-up token at `/en/verify-email/confirm#token=...` is refused. The page stays on `#verify-email-confirm-page` and no success text appears.
- **`loginFromAnotherDevice`** is a local helper. It calls `loginDevice('user')` and asserts a second session token exists, so the page's own refresh cookie and current session are left alone.
- **`Profile about and permissions`**
  - A customer sees the account creation date (a four-digit year) and the permissions panel.
  - The `editor` role gets a `permission-row` for subject `Note` and no `permissions-platform` group.
- **`Profile self-service`** logs in as `user` and opens `#profile-page` before each test. Its nested groups are:
  - **Language preference:** choosing Italian switches the URL to `/it/` and the UI text. After logout and a new login, the URL matches `/it(/|$)`, which shows the choice is stored on the record.
  - **Password change:** a valid change shows "Password changed". A wrong current password shows the API's own message inline in `password-change-error`, not "Unprocessable Entity", and the user stays on the profile.
  - **Sessions:** after a second login, the list has 2 items and exactly one `session-current`. Revoking the non-current item leaves 1.
  - **Email verification:**
    - A verified seed account shows no `verify-banner`.
    - An email change shows `pending-email-notice` with the new address and still no banner.
    - A mailbox-gated test reads the mailed link, checks that the template is `account.verify-request`, and confirms the change. It then expects "Email address changed" and a fresh login with the new address and the old password.
  - **Account deletion:** a mailbox-gated test confirms the dialog and lands on `#home-page` with the "Your account is locked and will be erased on" message. It then reads the email sent to the seed account's address. The content provided cuts off during this test.

## Relationships
- `tests/support/e2e/scenario.ts` supplies `seedAccount(...)`, which gives the seeded `user` account's email and password.
- `tests/support/e2e/harness.ts` supplies `loginDevice`, the server-side second login used for the sessions tests.
- `tests/support/e2e/commands.ts` supplies `expectMailTemplate` and `mailedLinkUrl`, and also `byTemplate`, which is imported but not used in the visible portion. The custom `cy.*` commands used here (`restore`, `loginAs`, `logout`, `skipUnlessMailbox`, `emailTo`) are presumably registered there or in the support setup.
- `scripts/e2e/mail-filters.ts` is a graph neighbour, but the visible content does not use it directly. It is likely related to mailbox lookup.

## Notes
- Mailbox-dependent tests call `cy.skipUnlessMailbox()` first, so they are skipped when no mailbox is available.
- The tests wait for hydration the way a user would. They check that the input is not disabled, or that the email field shows the seed value, before typing.
- Test passwords must satisfy `usersPasswordSchema`. The submit button is not disabled for an invalid form but reveals errors instead.
- Changing the email address revokes all sessions on the backend, so the test signs in again with the new address.
- Changing the email does not unverify the account. The new address stays in `pendingEmail` until a token confirms it.
- Comments say the happy-path email token flow, and the "unverified account shows the banner until the emailed token is spent" case, live in a separate `registration.cy.ts` spec.
- Tests rely on the `data-test` attributes and the page ids `#profile-page`, `#login-page` and `#home-page`.

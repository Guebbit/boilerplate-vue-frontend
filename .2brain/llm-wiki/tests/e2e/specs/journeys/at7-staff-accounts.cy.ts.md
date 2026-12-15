---
source: tests/e2e/specs/journeys/at7-staff-accounts.cy.ts
source_sha256: 4b611ca105811e779a392bd2df5d484ad12c389049269597d056e5cd40143aa3
context_sha256: d9f2d809bdd6ea8e5b8eeb40a8a3b1f08691766ccc53a1e3872b3fc90a2d1930
generated_at: 2026-12-14T11:49:07.005212+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at7-staff-accounts.cy.ts

## Purpose
Cypress end-to-end journey "AT7 · Staff accounts". It covers how an admin creates a staff account (a `manager` with the Italian locale and no password) and how that person gets started through the mailed setup link. It also covers the admin editing a user's phone, website and avatar, and the stale-record guard. The file header declares `requires-module: account, users, webhooks`.

## Key elements
- `STAFF`: email, username and password for the new manager. No seed knows this address, so the test signs in through the form, not `cy.loginAs`.
- `ITALIAN_SETUP_SUBJECT`: the expected Italian subject of the setup mail, `'Configura il tuo account'`.
- `EDITED`: the phone and website values typed into the edit form.
- **Test 1, setup link and menu** (skipped via `cy.skipUnlessMailbox()` when there is no mailbox):
  - The admin creates the user at `/en/users/create` with a role and locale and checks that no password field exists.
  - The test reads the mail to `STAFF.email`, checks the template `account.setup-request` and the Italian subject, then logs out and follows the mailed link.
  - On the setup page it sets the password and ticks the unticked Terms box. It then signs in with `signInWith`.
  - It expects the staff-enrollment banner and no admin menu until `enrolAuthenticatorApp()` runs. After a reload, `adminMenuLinks()` must lead to `/webhooks/subscriptions` and must not lead to `/users`, `/audit` or `/api-keys`.
- **Test 2, edit and stale guard:**
  - The test looks up the `editor` account's user id through `cy.accountOf` and `POST /users/search`.
  - It edits phone, website and avatar (uploading `tests/e2e/fixtures/sample-image.png`) and checks they persist after a reload.
  - It removes the avatar through a confirm dialog and checks it stays gone.
  - A `PATCH /users/:id` through `cy.apiAs` makes the form's record stale. The next save is refused and `user-edit-reload-latest` appears.
  - Clicking reload shows the other change, and the following save succeeds and persists.
- `beforeEach`: visits `/en`, calls `cy.restore()`, then visits `/en` again.

## Relationships
- `tests/support/e2e/commands.ts`: provides `mailedLinkUrl` and `expectMailTemplate`, imported by name. The `cy.*` custom commands used here are `restore`, `loginAs`, `logout`, `step`, `pickOption`, `emailTo`, `skipUnlessMailbox`, `accountOf` and `apiAs`. They are not imported, so they are presumably registered by the shared support files.
- `tests/support/e2e/security-steps.ts`: provides `enrolAuthenticatorApp`, which arms an authenticator app for the new staff member.
- `tests/support/e2e/steps.ts`: provides `adminMenuLinks` and `signInWith`.

## Notes
- The menu links are matched by where they lead (`endsWith`), not by prefix, because the new user's menu is in Italian.
- `manager` is used because every tier has it. It has webhook screens but no access to accounts, the audit trail or keys. The admin holds `assign:Role`, which is why the admin can grant the role.
- Per the file's comment, a staff role grants nothing until an authenticator app is enrolled.
- Test 2 clears each field before typing and uses `force: true` on the file input.

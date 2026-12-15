---
source: src/modules/users/tests/e2e/users.cy.ts
source_sha256: f6cc645a9adfd26e9f40c1197c930be94bd0443200209aa847cb5d15cd9d2097
context_sha256: eb3b657a2b1f7cb87a4d95be689689417d29b9bf2cacb4413a830753c1514fed
generated_at: 2026-12-14T11:14:23.123469+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/e2e/users.cy.ts

## Purpose
Cypress end-to-end spec that drives the real app to cover the functional behavior of the admin-only users module: list, create, edit, soft-delete/restore, and hard-delete. Accessibility and visual checks live in separate specs.

## Key elements
- `unique()`: builds a per-run unique suffix (`Date.now()` plus a random number) so specs sharing a backend don't collide.
- `searchUser(username, deleted)`: does a fresh `cy.visit('/en/users')`, types the username into the filter, picks `Include deleted` or `Not deleted`, then clicks `search-submit`. It uses a full page load on purpose. Row actions like delete and restore schedule their own reload, which could race a search run on the current page.
- `describe('Users')`: `beforeEach` visits `/en`, calls `cy.restore()`, then `cy.loginAs('admin')`.
  - **Users list**: checks the page title and that rows exist. It also checks that an active row shows view, edit, access, delete and hard-delete actions and no restore action.
  - **Create**: fills the email and username on `/en/users/create` and submits. It expects a redirect to the new user's detail page, showing the username and a verified tile that doesn't say "Not verified".
  - **Edit**: creates a user, opens `/en/users/<id>/edit`, changes the username and submits. It expects the "User updated successfully" toast and that the new value persists after `cy.reload()`.
  - **Delete, restore and hard-delete**: creates a user, then soft-deletes it, restores it and permanently deletes it. Each step is confirmed through the dialog and a toast. After each step a fresh `searchUser` checks the server-side state: the `row-deleted` badge, absence under `Not deleted`, `row-delete` back after restore, and the row gone after hard-delete.
  - **Customer self-deletion** (guarded by `cy.skipUnlessMailbox()`): a `user` account calls `DELETE /account`. Admin then finds the account via `POST /users/search` with `deleted: 'include'`. The test checks that the `row-erases-on` chip appears in the list and `user-erases-on` on the detail page. It restores the account through the confirm dialog and checks the chip disappears. It then reads the `account.restored` email.

## Relationships
- `tests/support/e2e/commands.ts`: provides `byTemplate`, imported directly. The spec also uses custom Cypress commands: `pickOption`, `restore`, `loginAs`, `skipUnlessMailbox`, `step`, `accountOf`, `apiAs` and `emailTo`. These are not imported in this file, so they presumably come from that support layer.
- `scripts/e2e/mail-filters.ts`: not referenced in this file's code. It is a graph neighbor, and the mail assertions (`byTemplate`, `emailTo`) are the likely connection.

## Notes
- Assertions rely on `data-test` attributes (e.g. `list-row`, `row-delete`, `app-dialog-confirm`) and on English toast text.
- Usernames are used to narrow the list, because the seeded data has enough other users that the default page wouldn't reliably show the new one.
- The mail test filters by template because the inbox also holds a `deletion-scheduled` mail. An unfiltered read would pass without the restore mail.
- The mail body check for the staff note ("Our team restored it") runs only when the `liveProfile` env value is `true`. The demo outbox keeps only `code:` and `linkUrl:` lines.

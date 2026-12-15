---
source: tests/e2e/specs/journeys/fr25-the-next-person-starts-empty.cy.ts
source_sha256: 63440e0d2b920d21e6df1365fe2684856a8b4734a62c732d7634b2e6861bc324
context_sha256: 5674bf93be168d45eabc78afb8bb056938dca1e2d28fc0deeaf859c431d04319
generated_at: 2026-12-14T11:49:34.656230+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/fr25-the-next-person-starts-empty.cy.ts

## Purpose
Cypress end-to-end journey for requirement FR25, "The next person starts empty". It checks that data from one session doesn't leak to the next person or linger after a logout. The first case covers a user switch in the same tab with no reload. The second covers a logout in another tab. The file is tagged `// requires-module: account, notes`.

## Key elements
- `ADMIN_ROW`: constant `'Welcome to the notes module'`. This seeded note is owned only by the administrator, so seeing it on screen counts as a leak.
- Test 1, *serves the next person no row of the administrator, and asks the server again*:
  - The admin logs in and opens `/en/notes`, and the admin row must exist.
  - `cy.switchUser('support')` swaps the user with no reload.
  - A `GET **/notes?*` intercept delays the response by 2500 ms and is aliased `@notes`.
  - The test opens the list with `cy.navigateViaMenu('admin', '/en/notes')`.
  - It asserts that `#notes-list-page` exists and the admin row does not, both before and after `cy.wait('@notes')`, and that no "Your session has expired" text appears.
- Test 2, *sends a private page to sign-in when another tab logs out, with no row left behind*:
  - The admin is on the full list.
  - `otherTab.post({ type: 'logout' })` simulates a logout in another tab.
  - The URL must include `/en/login` and `continue`, `#login-page` must exist, and the text "You must be logged to access this page" must be shown.
  - The admin row must not exist.
- `beforeEach`: runs `cy.visit('/en')` then `cy.restore()`.

## Relationships
- Imports `otherTab` from `tests/support/e2e/harness.ts` and uses it to post a `logout` message that stands in for another browser tab.

## Notes
- The `support` user holds `NoteAuthoring` and owns none of the seeded notes. Any seeded row visible after the switch therefore proves a leak.
- The test checks that `#notes-list-page` exists before asserting the row is absent. Without that check, an unrendered page would also have no rows and the test would pass for the wrong reason.
- The response delay holds the server's answer back. This verifies that the UI doesn't show the previous user's cached list while it waits.
- The `cy.restore`, `cy.loginAs`, `cy.switchUser`, `cy.navigateViaMenu` and `cy.step` commands are not imported here. They are presumably registered as global Cypress commands elsewhere in the support code.

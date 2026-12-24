---
source: src/modules/admin-key/tests/e2e/admin-key.cy.ts
source_sha256: 7907654c59d32085fba5c166fd11d8715845eec9558531eb38fe2a9cdea479cb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:20:40.237807+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/e2e/admin-key.cy.ts

## Purpose
Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. It covers the one real sign-in in this test tier: typing the key the backend published into the key screen opens the signed-in shell, while an unknown key is refused on the key screen and nothing is stored.

## Key elements
- `describe('Admin key')`: the suite. Its `beforeEach` visits `/en` and then calls `cy.restore()`.
- **Sign in with the published key**: `cy.loginAs('admin')` signs in through the form. The test then expects `[data-test=user-menu]` to exist and `/en/notes` to render `#notes-list-page`.
- **Sign in without the form**: `cy.loginAsFast('admin')` is described as "as the sweeps do". The test then expects the notes list page to load.
- **Wrong key**: the test types `not-the-key` at `/en/login` and submits the form. It expects:
  - `[data-test=admin-key-error]` contains "That key is not right".
  - The input keeps its value and keeps focus.
  - `#admin-key-page` is still shown and there is no user menu.
  - `sessionStorage` `app:admin-key` is `null`.
- **Guest redirect**: a guest visiting `/en/notes` lands on a URL containing `/login`. The test gets the key with `cy.adminKeyOf('admin')`, types it with `log: false` and submits. It then expects to return to `/en/notes`.
- **Sign out**: the test opens `[data-test=user-menu]` and clicks `[data-test=logout]`. It expects the URL to include `/en/login`, `sessionStorage` `app:admin-key` to be `null`, and the user menu to be gone.
- **Forgotten key**: after `cy.loginAs('admin')` and `cy.logout()`, a visit to `/en/notes` redirects to `/login`.

## Relationships
No graph neighbors, and the file imports nothing. It is a standalone spec that drives the running app through the browser, using app selectors such as `[data-test=admin-key-input]`, `#admin-key-page` and `#notes-list-page`.

## Notes
- The spec calls the Cypress commands `cy.restore`, `cy.loginAs`, `cy.loginAsFast`, `cy.adminKeyOf` and `cy.logout`. None of them is defined in this file.
- The key is stored in `sessionStorage` under `app:admin-key`. The tests assert it is cleared on a wrong key and on logout.
- The key is typed with `{ log: false }` so it stays out of the Cypress command log.
- All routes use the `/en` locale prefix.
- The last test is titled "forgets the key once the tab drops it", but it simulates this by calling `cy.logout()`. It does not close a tab.

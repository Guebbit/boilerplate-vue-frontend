---
source: src/modules/admin-key/tests/e2e/admin-key.cy.ts
source_sha256: 775d552c6234ce9700b8637adc2dc8ff9acd20b0cccca99a9fb6971868de1df6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:21:10.119413+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/e2e/admin-key.cy.ts

## Purpose
Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. According to its header comment, this is the one sign-in this test tier has. A key published by the backend is typed into the key screen and opens the signed-in shell. A key the backend doesn't know is refused on the key screen, and nothing is kept.

## Key elements
The file has one `describe('Admin key')` block. Its `beforeEach` runs `cy.visit('/en')` and then `cy.restore()`. It contains five tests:

- **Sign in with the published key**: `cy.loginAs('admin')` shows `[data-test=user-menu]`. Visiting `/en/notes` then shows `#notes-list-page`.
- **Sign in without the form**: `cy.loginAsFast('admin')`, described as "as the sweeps do". It then checks that `/en/notes` loads.
- **Wrong key**: on `/en/login`, it types `not-the-key` into `[data-test=admin-key-input] input` and submits the form. It then asserts:
  - `[data-test=admin-key-error]` contains "That key is not right".
  - The input keeps its value and has focus.
  - `#admin-key-page` is still shown.
  - `[data-test=user-menu]` does not exist.
  - `sessionStorage['app:admin-key']` is `null`.
- **Guest redirect**: a guest visiting `/en/notes` ends up on a URL containing `/login`. The test gets the key with `cy.adminKeyOf('admin')` and types it with `log: false`. After submitting, it expects `/en/notes` and `#notes-list-page`.
- **Forgets the key**: after `loginAs('admin')` and `cy.logout()`, visiting `/en/notes` redirects to `/login`.

## Relationships
The graph lists no neighbors, so this file has no tracked dependencies on other files. It calls custom Cypress commands (`restore`, `loginAs`, `loginAsFast`, `adminKeyOf`, `logout`) whose definitions are not visible here. It also depends on app routes and DOM hooks: `/en`, `/en/login`, `/en/notes`, `data-test` attributes, and the `#notes-list-page` and `#admin-key-page` ids.

## Notes
- The key is read from `sessionStorage` under `app:admin-key`. The last test is titled "forgets the key once the tab drops it".
- The key is typed with `{ log: false }` so it stays out of the Cypress command log.
- Tests use the locale-prefixed `/en` routes.

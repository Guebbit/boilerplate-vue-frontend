---
source: src/modules/admin-key/tests/e2e/admin-key.cy.ts
source_sha256: 54744c02a395ed2bbdcb49c0ef7ce88c43a978dd867607a882a80ea270a52def
context_sha256: 4d12ccdc707161f014ff4cdb5f91eada693a7569d14671d98ba1b0937a34a338
generated_at: 2026-12-14T08:19:21.486942+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/e2e/admin-key.cy.ts

## Purpose
Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. It is the one sign-in this test tier exercises. The key the backend published, typed into the key screen, opens the signed-in shell. A key the backend does not know is refused on the key screen itself, and nothing is kept.

## Key elements
- `describe('Admin key')`: the suite. `beforeEach` visits `/en`, then calls `cy.restore()`.
- **Sign in with the published key**: `cy.loginAs('admin')` shows `[data-test=user-menu]`. `/en/notes` then renders `#notes-list-page`.
- **Sign in without the form**: `cy.loginAsFast('admin')`, described as "as the sweeps do". `/en/notes` then renders `#notes-list-page`.
- **Wrong key**: types `not-the-key` into `[data-test=admin-key-input] input` at `/en/login` and submits the form. It then checks that:
  - `[data-test=admin-key-error]` contains "That key is not right".
  - The input keeps its value and is focused.
  - `#admin-key-page` is still shown and no `user-menu` exists.
  - `sessionStorage` key `app:admin-key` is `null`.
- **Guest redirect**: a guest visiting `/en/notes` lands on a URL containing `/login`. After typing the real key (`adminKeyFor('admin')`, typed with `log: false`) and submitting, they return to `/en/notes`.
- **Forgetting the key**: after `cy.loginAs('admin')` and `cy.logout()`, visiting `/en/notes` redirects to `/login`.

## Relationships
- Imports `adminKeyFor` from `tests/support/e2e/scenario.ts`. It is used only in the guest-redirect test to get the key the backend published for the `admin` role.

## Notes
- The real key is typed with `{ log: false }` so it stays out of the Cypress command log.
- The wrong-key test checks persistence through `sessionStorage['app:admin-key']`. The last test's title says "once the tab drops it", which matches session-scoped storage.
- Routes are locale-prefixed (`/en/...`).
- `cy.restore`, `cy.loginAs`, `cy.loginAsFast` and `cy.logout` are used without an import. They are custom Cypress commands registered elsewhere, and this file does not show where.

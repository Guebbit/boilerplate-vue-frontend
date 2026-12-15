---
source: src/modules/notes/tests/e2e/roles.cy.ts
source_sha256: fcad9b35f62de17c3a0ff2e21d886c0aa275c612932ad293d514207f3910eb93
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T10:54:10.286979+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks who may open the note pages. Every persona walks the listed pages and buttons, and the browser must agree with what that persona's own rules say. It lives inside the notes module so that deleting the module also deletes its sweep. It also holds one hand-written test for another author's note.

## Key elements
- `sweepRoles('note', [...])`: runs the role sweep over two cases:
  - `notes list`: route `/en/notes`, requires `read Note`, page root `#notes-list-page`, and has a `[data-test=note-create]` button that requires `create Note`.
  - `note create`: route `/en/notes/create`, requires `create Note`, page root `#note-create-page`.
- `ADMIN_PUBLISHED`: the id `65e1a0000000000000000e04` of the admin's seeded published note.
- `describe('note, another author’s record')`: a `beforeEach` runs `cy.visit('/en')` and `cy.restore()`. It has one test, which logs in as `moderator` and visits `/en/notes/<ADMIN_PUBLISHED>`. The test expects `#note-target` to exist. It expects `[data-test=note-go-to-edit]`, `[data-test=note-delete]` and `[data-test=note-status-actions]` not to exist.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`. That helper does the per-persona checking. This file only supplies the case list (name, route, `can` rule, `pageRoot`, optional `buttons`).

## Notes
- The moderator holds `display:Note` (read everyone's) but `update` and `delete` only on their own rows. The row's `actions` therefore switch the edit, delete and status controls off on someone else's note.
- The `can` tuples are `[action, subject]` rule pairs, for example `['read', 'Note']`.

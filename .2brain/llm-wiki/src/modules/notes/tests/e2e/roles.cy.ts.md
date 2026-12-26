---
source: src/modules/notes/tests/e2e/roles.cy.ts
source_sha256: 5a79b64821ed0fb261b23e4b30039f06c21e6d6cd5b43d6cac9473d7b84bdab7
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-24T23:40:57.353923+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks who may open the note pages. Each persona walks the note pages and buttons, and the browser's behavior must match that persona's own permission rules. The file sits inside the notes module, so deleting the module also deletes its role sweep.

## Key elements
- **`sweepRoles('note', [...])`**: the shared helper call, with two cases:
  - `notes list`: route `/en/notes`, requires `read` on `Note`, page root `#notes-list-page`. It has one button, `[data-test=note-create]`, which requires `create` on `Note`.
  - `note create`: route `/en/notes/create`, requires `create` on `Note`, page root `#note-create-page`.
- **`ADMIN_PUBLISHED`**: the id `65e1a0000000000000000e04`. It is the admin's seeded published note.
- **`describe('note, another author’s record')`**: a hand-written test. Before each test it visits `/en` and calls `cy.restore()`.
  - The test logs in as `moderator` with `cy.loginAs` and visits `/en/notes/<ADMIN_PUBLISHED>`.
  - It asserts that `#note-target` exists.
  - It asserts that `[data-test=note-go-to-edit]`, `[data-test=note-delete]` and `[data-test=note-status-actions]` do not exist.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`. That helper runs the sweep. This file only supplies the module name (`'note'`) and the case list.

## Notes
- Routes are hard-coded under the `/en` locale.
- The moderator case depends on seeded data, namely the admin's published note id.
- `cy.restore()` and `cy.loginAs()` are used but not defined in this file.
- The in-file comment says the moderator holds `readAll:Note` but has `update` and `delete` only on their own rows. The row's `actions` switch therefore turns the edit, delete and status controls off.

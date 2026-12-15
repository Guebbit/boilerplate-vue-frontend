---
source: src/modules/notes/tests/e2e/actions.cy.ts
source_sha256: d0196d3fddab3fde0a9ffe8103502b1cda4847d2e85401907d019b33d389c2db
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-14T10:53:26.629082+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec declaring the note module's failure-path rows for the shared `actionTable` runner. Each row presses a control while its request is answered with a server fault. The page must then show the alert, keep what was typed, and work again once the stub is removed. The file's own doc comment calls it the table a new module copies.

## Key elements
- `actionTable('note', [...])`: the single call that registers all rows for the `note` module.
- `EDITOR_PUBLISHED` (`65e1a0000000000000000e01`): the editor's seeded published note. It is the same pinned id the a11y sweep edits.
- Five rows, all run as the `editor` persona:
  - **Create** (`/en/notes/create`, `kind: 'form'`): `prepare` types a title and body. `POST **/notes` fails, the alert is `note-create-error`, and the control is `form button[type=submit]`.
  - **Edit** (`/en/notes/<id>/edit`, `kind: 'form'`): `prepare` waits for the title to be non-empty, then appends " (edited)". `PATCH **/notes/<id>` fails, the alert is `note-edit-form-error`, and the control is `[data-test=note-submit]`.
  - **Delete from list** (`/en/notes`, `kind: 'row'`): clicks the first `row-delete` and confirms in the dialog. `DELETE **/notes/*` fails, the alert is `notes-list-row-action-error`, and `[data-test=list-row]` must remain listed.
  - **Delete from detail** (`/en/notes/<id>`, `kind: 'row'`): clicks `note-delete` and confirms. `DELETE **/notes/<id>` fails, the alert is `note-target-delete-error`, and `note-delete` must remain.
  - **Status move** (`/en/notes/<id>`, `kind: 'row'`): clicks `note-move-archive`. `POST **/notes/<id>/archive` fails, the alert is `note-target-status-error`, and `note-status-actions` must remain.
- Row fields used: `name`, `persona`, `route`, `prepare` (optional), `trigger`, `intercept` (`method`, `url`, `operation`), `kind`, `alert`, `message`, and `control` (form rows) or `listed` (row rows).

## Relationships
- Imports `actionTable` from `tests/support/e2e/action-table.ts`. That runner consumes the row definitions and performs the fault, assert-alert and retry cycle. This file supplies data and selectors only.

## Notes
- `form` rows specify `control`. `row` rows specify `listed`, the element that must still be present after the failure.
- `intercept.operation` holds the path template (`/notes/{id}`, `/notes/{id}/archive`), apart from the glob `url`.
- Routes are locale-prefixed (`/en/...`).
- The messages are `The create failed`, `The save failed`, `The delete failed` and `The move failed`.

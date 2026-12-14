---
source: src/modules/notes/tests/e2e/actions.cy.ts
source_sha256: 2d4ac3de8d00d439be7b1ce3420a9d3cc0abfb7d1763b03cb7999725da9c26a7
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-14T08:21:54.630324+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec covering the note module's failure paths. Each row in the table presses a control while its request is answered with a server fault, then checks that the page shows the alert, keeps what was typed, and works again once the stub is removed. Its module doc describes it as the table a new module copies.

## Key elements
- `actionTable('note', [...])`: the only call. It hands five row definitions to the shared runner.
- `PUBLISHED`: the seeded published note id `65e1a0000000000000000e01`. The a11y sweep edits the same pinned id.
- Row fields:
  - `name`, `persona` (all rows use `admin`) and `route`.
  - Optional `prepare`, which types into the form before the trigger.
  - `trigger`, the action that sends the request.
  - `intercept`, with `method`, `url` and `operation`, naming the request to fault.
  - `kind`, either `form` or `row`.
  - `alert` (a `data-test` id) and `message` (the expected alert text).
  - `control` for `form` rows and `listed` for `row` rows.
- The five rows:
  - **Create** (`form`): POST `/notes`, alert `note-create-error`.
  - **Edit** (`form`): PATCH `/notes/{id}`, alert `note-edit-form-error`.
  - **Delete from the list** (`row`): DELETE `/notes/{id}`, alert `notes-list-row-action-error`, and `list-row` must still be listed.
  - **Delete from the detail page** (`row`): alert `note-target-delete-error`, and `note-delete` must still be present.
  - **Status move to archive** (`row`): POST `/notes/{id}/archive`, alert `note-target-status-error`, and `note-status-actions` must still be present.

## Relationships
Imports `actionTable` from `tests/support/e2e/action-table.ts`. That file supplies the runner that executes each row. This spec supplies only the data: routes, selectors, intercept targets and expected messages.

## Notes
- `form` rows are paired with a `control` selector. `row` rows are paired with a `listed` selector.
- The intercept `url` is a glob (`**/notes/*`, `**/notes/<id>`), and `operation` is an OpenAPI-style path template.
- Both delete rows and the status-move row confirm through `app-dialog-confirm` or click the move button. These rows do not use `prepare`.
- All routes are under `/en/`.

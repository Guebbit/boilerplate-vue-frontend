---
source: src/modules/locales/tests/e2e/actions.cy.ts
source_sha256: 2fda35bd5cc5eb066432c45656fc3d735e81d86a647c8a3c2c0d4bfe266b3710
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-14T10:45:46.355005+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec covering the failure paths of the languages (locales) page. It feeds two scenarios into the shared `actionTable` runner. In each, a server fault on the request must leave the UI in place (form or row), show an error alert, and let a retry succeed.

## Key elements
- `actionTable('locales', [...])`: the only call. The first argument is the suite name, and the second is an array of case definitions.
- **Registration case** (`kind: 'dialog'`):
  - Runs as persona `editor` on `/en/locales`.
  - `prepare` opens the create dialog and types tag `de`, name `German` and native name `Deutsch`.
  - `trigger` clicks `language-save`.
  - It intercepts `POST **/locales` (operation `/locales`).
  - The expected alert is `language-form-error`.
  - The dialog (`[data-test=language-form]`) must stay open with the typed input kept, and `language-save` is the `control`.
- **Delete case** (`kind: 'row'`):
  - Runs as persona `editor` on `/en/locales`.
  - `trigger` clicks `row-delete` on the `ja` row, then `app-dialog-confirm`.
  - It intercepts `DELETE **/locales/*` (operation `/locales/{locale}`).
  - The expected alert is `locales-list-delete-error`.
  - The row must remain listed, checked through `listed: '[data-test=row-delete]'`.

## Relationships
- Imports `actionTable` from `tests/support/e2e/action-table.ts`. That runner consumes the case fields (`name`, `persona`, `route`, `prepare`, `trigger`, `intercept`, `kind`, `alert`, `dialog`, `control`, `listed`). This file only declares the data and selectors.

## Notes
- The delete case is pinned to the `ja` row (`[data-language=ja]`) because any other row could be a live seeded language.
- Selectors use `data-test` attributes, and the row is located with `data-language`.
- This spec does not contain the failure and retry mechanics. Any such behavior comes from `actionTable`, whose source is not shown here.

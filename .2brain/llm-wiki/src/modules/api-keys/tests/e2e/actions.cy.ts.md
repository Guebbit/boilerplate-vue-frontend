---
source: src/modules/api-keys/tests/e2e/actions.cy.ts
source_sha256: 7d3036d3873d4803d62dddfdb0fbfc99fa1f9abdb9cc74d557ab354bc84d66f8
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-24T23:39:02.752373+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec for the api-keys module's failure paths. It feeds two rows into the shared `actionTable` runner. Each row has the server answer a request with a fault. The row checks that an error alert appears and the UI state is kept. The row also checks that the action works again once the stub is removed.

## Key elements
- `weekAhead()`: returns a `datetime-local`-formatted string (ISO, sliced to minutes) for a date seven days ahead. The mint form requires an expiry.
- `actionTable('api-keys', [...])`: registers two rows.
  - **Failed mint** (`kind: 'form'`)
    - Persona `admin`, route `/en/api-keys/create`.
    - `prepare` types a name, picks the `readAll:Locale` permission and enters an expiry from `weekAhead()`.
    - `trigger` submits the form.
    - It intercepts `POST **/api-keys` (operation `/api-keys`).
    - It expects the alert `api-key-create-error` with message "The mint failed". The form and its typed values must remain, and a retry must succeed.
  - **Failed revoke** (`kind: 'row'`)
    - Persona `admin`. The `route` is a function that first creates a key through `cy.apiAs('admin', 'POST', '/api-keys', ...)`. The key has a unique `fault-<timestamp>` name, the `readAll:Locale` permission and an expiry a week out. It then resolves to `/en/api-keys`.
    - `trigger` clicks the first `row-revoke` button and then `app-dialog-confirm`.
    - It intercepts `DELETE **/api-keys/*` (operation `/api-keys/{id}`).
    - It expects the alert `api-keys-list-row-action-error` with message "The revoke failed". The key must stay listed (`listed: '[data-test=list-row]'`), and a retry must succeed.

## Relationships
- Imports `actionTable` from `tests/support/e2e/action-table.ts`. That runner consumes the row definitions: `name`, `persona`, `route`, `prepare`, `trigger`, `intercept`, `kind`, `alert`, `message` and `listed`. This file only supplies data and the module-specific steps.

## Notes
- `route` can be a string or a function returning a Cypress chain that resolves to a path. The revoke row uses the function form to seed data first.
- Selectors use `data-test` attributes.
- The revoke row repeats the seven-day expiry inline as an ISO string rather than calling `weekAhead()`, which yields the `datetime-local` format for the form.

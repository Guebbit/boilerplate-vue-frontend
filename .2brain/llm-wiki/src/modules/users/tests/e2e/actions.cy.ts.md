---
source: src/modules/users/tests/e2e/actions.cy.ts
source_sha256: 48a5ea493ede9c66d3fd01d7527e32a1dbb0a989db59302552c922a1eea08310
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-14T11:13:54.765981+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec for the users module's failure paths. It feeds a table of cases to the shared `actionTable` runner. Each case answers a request with a server fault. The spec checks that the UI shows the alert, keeps what the user typed, and works again once the stub is removed.

## Key elements
- `unique()`: local helper that returns a per-run unique string (`Date.now()` plus a random number). It keeps usernames and emails from colliding when two specs share one backend.
- `actionTable('users', [...])`: the only call. It registers four cases, all run as the `admin` persona:
  - **Failed create** (`kind: 'form'`): opens `/en/users/create` and types a unique email and username. It submits the form, which intercepts `POST **/users`. It expects the alert `user-create-submit-error` with the message "The create failed".
  - **Failed edit** (`kind: 'form'`): `route` is a function. It creates a user through `cy.apiAs('admin', 'POST', '/users', ...)` and returns `/en/users/<id>/edit`. It waits for the username field to be non-empty and appends `-edited`. It submits, which intercepts `PATCH **/users/*` (operation `/users/{id}`). It expects the alert `user-edit-submit-error` with the message "The save failed".
  - **Failed delete** (`kind: 'row'`): opens `/en/users`. It clicks the first `row-delete` button, then `app-dialog-confirm`. It intercepts `DELETE **/users/*`. It expects the alert `users-list-row-action-error` with the message "The delete failed". The row selector `[data-test=list-row]` (`listed`) is used to check the row stays listed.
  - **Slow record read** (`kind: 'slow'`): `route` is a function that uses `cy.accountInRole('user')` to build `/en/users/<id>/edit`. It intercepts `GET **/users/*` (operation `/users/{id}`). The field is `user-edit-username` and the typed text is `typed-before-the-switch`. The case name says the form stays closed until the read lands, and that a refetch keeps what was typed.

## Relationships
- Imports `actionTable` from `tests/support/e2e/action-table.ts`. That runner consumes the case fields used here: `name`, `persona`, `route`, `prepare`, `trigger`, `intercept`, `kind`, `alert`, `message`, `listed`, `field` and `typed`. It also does the stubbing and the assertions. This file only supplies data and the per-case steps.

## Notes
- `route` can be a string or a function that returns a Cypress chain resolving to a path. The edit and slow cases use the function form to set up data first.
- `intercept.operation` holds an API path template (e.g. `/users/{id}`), separate from the glob `url`.
- Routes are hard-coded to the `/en` locale.
- The delete case acts on the first row in the list. It does not create a dedicated user.
- The edit and slow cases call the custom Cypress commands `cy.apiAs` and `cy.accountInRole`, which are not defined in this file.

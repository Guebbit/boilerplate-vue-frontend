---
source: src/modules/api-keys/tests/e2e/actions.cy.ts
source_sha256: 67b0f33e1f8d57a0744a456d9f130e94872c9f53fbe8a30bd204156b2dcda21e
context_sha256: 9e6cbfaae948277c920706cdffc6af58642077b053a7f25b755f85b0d8cbd1d2
generated_at: 2026-12-14T10:40:03.052404+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/e2e/actions.cy.ts

## Purpose
Cypress end-to-end spec for the api-keys module's failure paths. It feeds two rows to the shared `actionTable` runner. Each row has the server fault a request with a stub, then checks that the UI shows an error alert, keeps its state, and works again once the stub is removed.

## Key elements
- `weekAhead()`: returns a `datetime-local`-formatted value (ISO string sliced to 16 characters) one week from now. The mint form requires an expiry.
- `actionTable('api-keys', [...])`: registers the rows below.
- **Mint row** (`kind: 'form'`)
  - Runs as the `admin` persona on `/en/api-keys/create`.
  - `prepare` types a name, picks the `display:Locale` permission and fills the expiry.
  - `trigger` submits the form.
  - Intercepts `POST **/api-keys` (operation `/api-keys`).
  - Expects alert `api-key-create-error` with message "The mint failed". The form and its typed values must be kept, and a retry must succeed.
- **Revoke row** (`kind: 'row'`)
  - Runs as `admin`.
  - `route` first creates a key through `cy.apiAs('admin', 'POST', '/api-keys', …)` with a timestamped `fault-` name, then resolves to `/en/api-keys`.
  - `trigger` clicks the first `row-revoke` button and then `app-dialog-confirm`.
  - Intercepts `DELETE **/api-keys/*` (operation `/api-keys/{id}`).
  - Expects alert `api-keys-list-row-action-error` with message "The revoke failed". The key must stay listed (`listed: '[data-test=list-row]'`), and a retry must succeed.

## Relationships
- Imports `actionTable` from `tests/support/e2e/action-table.ts`. That runner consumes the row definitions (`name`, `persona`, `route`, `prepare`, `trigger`, `intercept`, `kind`, `alert`, `message`, `listed`) and runs the stubbed-failure and retry flow. This file only supplies the api-keys data.

## Notes
- `route` can be a plain path string or a function that returns a Cypress chain resolving to a path. The revoke row uses the function form to seed data.
- Selectors rely on `data-test` attributes.
- The permissions input selector excludes `type=hidden` inputs.

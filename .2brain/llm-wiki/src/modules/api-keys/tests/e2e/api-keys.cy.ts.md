---
source: src/modules/api-keys/tests/e2e/api-keys.cy.ts
source_sha256: a989d97c2a00e5ade3d88cd87906521f5ebf840d30bafaab2732c651e6d58fd7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:39:15.367247+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/e2e/api-keys.cy.ts

## Purpose
Cypress end-to-end spec that drives the real app to cover the functional behavior of the admin-only api-keys module: the list page, ownership and revocation of a seeded key, and the full mint-then-revoke flow. The accessibility sweep is a separate spec.

## Key elements
- `unique()`: returns a timestamp plus random suffix, so concurrent specs on the same backend don't collide on key names.
- `weekAhead()`: returns a `datetime-local`-formatted value one week out, because the mint form requires an expiry.
- `describe('API keys')`: the root suite. Before each test it visits `/en`, calls `cy.restore()`, then calls `cy.loginAs('admin')`.
- `List` tests: visit `/en/api-keys`. They check that `#api-keys-list-page` exists, that the `h1` contains "API keys", and that a "New credential" link or button is present.
- `A key created by someone else`: uses the key "The editor's content integration", seeded by the backend's api-keys scenario and owned by the demo editor.
  - It sets the page size to 50 (via `cy.pickOption`) and checks that `[data-test=api-key-owner]` reads `editor`.
  - It clicks `row-revoke` and checks that the dialog message contains "are told by email".
  - After confirming, it checks that `api-key-status` has `data-status="revoked"`.
- `Mint and revoke` test:
  - It fills the create form (name, a `readAll:Locale` permission, and expiry) and submits.
  - It checks that the secret-reveal modal is visible and that its `curl` line (`api-key-curl`) contains the same secret. It stores the secret as the alias `shownSecret`.
  - It ticks the "saved" checkbox and continues. The test then checks that the URL has left `/create`, that "Credential minted" shows, and that the curl element is gone.
  - After a reload, it asserts that the secret appears nowhere on the page.
  - It then sets the page size to 50 and revokes the new key. The confirm dialog message must contain "keeps running". Afterwards the row must have no `row-revoke` button.

## Relationships
The graph lists no neighbors, so this file has no tracked dependencies on other files. At runtime it exercises the running app through `data-test` attributes in the UI and relies on backend seed data for the "editor" key.

## Notes
- The mint test sets the page size to 50 because the list has no search, so the new key must appear on the single fetched page.
- The audit link in the revoke dialog is deliberately not asserted. It belongs to the `observability` module, which this module's build may not include.
- The permission input is selected with `input:not([type=hidden])`, and the permission is committed with `{enter}`.
- The secret is shown only once. The test checks that it is absent from the page after the modal closes and after a reload.
- The spec uses the custom Cypress commands `cy.restore`, `cy.loginAs` and `cy.pickOption`. They are not defined in this file.

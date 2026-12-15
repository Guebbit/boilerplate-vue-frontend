---
source: src/modules/api-keys/tests/e2e/api-keys.cy.ts
source_sha256: a2e357e9dd94c58587cc0ec08fca2b874d448f7ebcc3381a9c999da851969c5b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:40:15.016363+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/e2e/api-keys.cy.ts

## Purpose
Cypress end-to-end spec for the admin-only `api-keys` module. It drives the real app to cover the list page and the full mint-then-revoke flow. Accessibility checks live in a separate spec, so this file covers functional behavior only.

## Key elements
- `unique()`: returns a `Date.now()`-plus-random string, so credential names do not collide when specs run against the same backend.
- `weekAhead()`: returns a `datetime-local` value one week in the future. The mint form requires an expiry.
- `describe('API keys')`: the top-level suite. Its `beforeEach` visits `/en`, calls `cy.restore()`, then calls `cy.loginAs('admin')`.
- `describe('List')`: visits `/en/api-keys`. It asserts that `#api-keys-list-page` exists, that the `h1` contains "API keys", and that a "New credential" link or button is present.
- `describe('Mint and revoke')`: a single test that runs the whole flow.
  - **Mint:** it fills the create form at `/en/api-keys/create`. The fields are name, a permission (`display:Locale`) and the expiry. It then submits the form.
  - **Secret reveal:** the secret modal (`secret-reveal`) must be visible. The test captures the secret text and checks that the `api-key-curl` element contains it. It then ticks the "saved" confirmation and clicks continue.
  - **Secret shown once:** after the redirect away from `/create`, the "Credential minted" message appears. `api-key-curl` no longer exists, and the secret is absent from the page body, including after a `cy.reload()`.
  - **Revoke:** it sets the page size to 50 with `cy.pickOption`, because the list has no search. It then clicks `row-revoke` on the new row and checks that the dialog message contains "keeps running". After confirming, the row no longer has a revoke button.

## Relationships
No graph neighbors. The spec runs against the live app through `data-test` selectors and the `/en/api-keys` routes, and it does not import any modules.

## Notes
- The audit link in the revoke dialog belongs to the `observability` module, which this module's build may not include, so the test deliberately does not assert on it.
- The test checks that the secret is shown once, and that nothing shows it after "Done" or after a reload.
- The final assertion for a revoked credential is that the row has no revoke button. The row itself stays in the list.

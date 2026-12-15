---
source: src/modules/webhooks/tests/e2e/webhooks.cy.ts
source_sha256: d7b229bbc17e4a751553901647bec0dd04bb25e8a47e0ed4ffc00ce9d7a9e1aa
context_sha256: f89226a99f37e8670a72c5a7fdb440d633ef928eadfbd469fefbd1421ad031df
generated_at: 2026-12-14T11:21:36.652648+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/e2e/webhooks.cy.ts

## Purpose
Cypress end-to-end spec that drives the real app to cover the admin-only webhook subscriptions module: list, create, edit, delivery log and delete. Accessibility checks live in a separate spec (`a11y.cy.ts`), so this file covers functional behavior only.

## Key elements
- `unique()`: builds a per-run path (`/e2e-hook-<timestamp>-<random>`). Specs racing the same backend can't collide on it. It avoids the word "dead", which the sink answers with a 503.
- `publishANote()`: creates a note with `cy.createNote()` and publishes it through `POST /notes/:id/publish` as admin. This yields one `note.published` event.
- Top-level `beforeEach`: visits `/en`, calls `cy.restore()`, then `cy.loginAs('admin')`.
- **List**:
  - Checks the page title (`#webhooks-list-page`, `h1` "Webhook subscriptions").
  - Clicks the URL column header and checks that sorting by address sets `sort=url` and keeps the order after a reload.
- **Create**:
  - Fills the real form (URL, description, `note.published` event type) and submits it.
  - Handles the one-time signing-secret modal (`secret-reveal`): confirms the secret is saved, then continues.
  - Asserts the app leaves `/create`, shows "Subscription created" and shows the URL.
- **Edit**:
  - Seeds a subscription through the API and edits its description in the form.
  - Asserts "Subscription updated" appears and the new value survives a reload.
- **Delivery log**:
  - Publishes a note, polls the deliveries API until a delivery exists, and checks the row count and the displayed event id.
  - Publishes a second note and uses the Refresh button to bring in the new row.
- **Delete**:
  - Clicks the row's delete button and confirms in the dialog.
  - Asserts "Subscription deleted" appears and the row is gone from the list.

## Relationships
- `tests/support/e2e/integrator.ts`: provides `sinkEndpoint(path)`, which resolves a path onto the seeded sink's origin. Every subscription URL in the spec comes from it.
- `tests/support/e2e/steps.ts`: provides `eventually(fn, predicate)`, which the delivery-log test uses to wait until the API lists the expected number of deliveries.
- The spec also uses custom Cypress commands defined elsewhere and not visible here: `restore`, `loginAs`, `apiAs`, `createNote`, `createWebhookSubscription`, `pickOption` and `step`.

## Notes
- The edit test waits for the description input to be enabled before typing. The form disables its fields while loading, and keys typed into a disabled field are dropped.
- The create test sends `{esc}` after picking an event type because the multi-select stays open after a pick. This keeps it from interfering with the submit.
- The list sort test creates two subscriptions in reverse order and switches the page size to 50. It filters rows by a per-run stem so unrelated rows don't affect the order check.
- The delivery-log test checks the displayed event id against the one the API returns. It then publishes a second note, and the second row appears only after the Refresh click. The step label says Refresh "reads it past the cache".
- Specs are scoped to the `/en` locale.

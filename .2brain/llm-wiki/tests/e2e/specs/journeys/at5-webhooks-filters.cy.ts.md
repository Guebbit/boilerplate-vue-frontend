---
source: tests/e2e/specs/journeys/at5-webhooks-filters.cy.ts
source_sha256: 708df03f9cf3ae26cf21665cd43c975d27bdda56590c22e18746141a2b4fbccb
context_sha256: f89226a99f37e8670a72c5a7fdb440d633ef928eadfbd469fefbd1421ad031df
generated_at: 2026-12-14T11:48:57.959375+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at5-webhooks-filters.cy.ts

## Purpose
Cypress end-to-end journey "AT5 · Webhooks list filter". It creates one enabled and one paused webhook subscription, then checks that the "Status" filter on the subscriptions list shows only matching entries and that reset brings both back. It is gated by the `// requires-module: webhooks` header comment.

## Key elements
- `describe('AT5 · Webhooks list filter')`: the single suite. Its `beforeEach` visits `/en` and calls `cy.restore()`.
- One `it` test, which does the following:
  - Creates two subscriptions with `cy.createWebhookSubscription`, each pointing at a URL from `sinkEndpoint` (`/hook-at5-on` and `/hook-at5-off`).
  - Pauses the second one via `cy.apiAs('admin', 'POST', '/webhooks/subscriptions/{id}/disable')`.
  - Logs in as admin, enables network tracking (`cy.trackNetwork`, `cy.settleNetwork`) and opens `/en/webhooks/subscriptions`.
  - Waits for at least 2 `[data-test=row-view]` rows and asserts both IDs are listed.
  - Uses `cy.pickOption('[data-test=filter-enabled]', ...)` for each filter step:
    - **Enabled:** the enabled ID is present and the paused ID is absent.
    - **Paused:** the list equals exactly `[off.id]`.
    - **Reset:** both IDs are included again.
  - Each stage is labelled with `cy.step(...)`.

## Relationships
- `tests/support/e2e/integrator.ts`: provides `sinkEndpoint`, which supplies the webhook target URLs for the subscriptions.
- `tests/support/e2e/steps.ts`: provides `listedIds` (reads the IDs currently listed), `submitSearch` (applies the filter) and `resetSearch` (clears it).
- The `cy.*` custom commands (`restore`, `createWebhookSubscription`, `apiAs`, `loginAs`, `trackNetwork`, `settleNetwork`, `pickOption`, `step`) are used here but defined elsewhere, not in these neighbors.

## Notes
- The "paused" assertion uses `deep.equal [off.id]`. The step label says this also excludes the seeded subscription, so the paused view is expected to contain only this test's paused subscription.
- The reset assertion checks membership (`include.members`), not equality, because the pager decides how many items fit on one page.
- The nested `.then` callbacks run in sequence: the first subscription is created before the second.

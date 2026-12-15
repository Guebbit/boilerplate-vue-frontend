---
source: src/modules/webhooks/tests/e2e/roles.cy.ts
source_sha256: 8b60d09ae4f226eeed0cc5c693b76257425cb3b231595c9467f5e5ccf4393b21
context_sha256: d3b9fdbd1aaf4586ad3d85087598aa4466738aa4261861580ddc6cf9e8ae15e2
generated_at: 2026-12-14T11:21:27.414387+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/e2e/roles.cy.ts

## Purpose
Cypress e2e spec that checks which personas (roles) may open the webhook pages. For each page listed, the browser's behavior must agree with what that persona's own permission rules say. The file is co-located with the webhooks module so that deleting the module also deletes its sweep. It holds only the case list. The sweeping logic lives in the helper.

## Key elements
- `sweepRoles('webhooks', [...])`: the only call in the file. It takes the module name and an array of page cases.
- Case fields used:
  - `name`: a label for the case.
  - `route`: the page URL.
  - `can`: a `[action, subject]` permission tuple.
  - `menuHref` (optional): the navigation menu link for the page.
  - `pageRoot`: the CSS selector of the page's root element.
- Cases defined:
  - `subscriptions`: `/en/webhooks/subscriptions`. Needs `read WebhookSubscription`. Has a menu link. Root is `#webhooks-list-page`.
  - `subscription create`: `/en/webhooks/subscriptions/create`. Needs `create WebhookSubscription`. No menu link. Root is `#webhook-create-page`.
  - `deliveries`: `/en/webhooks/deliveries`. Needs `read WebhookSubscription`. Has a menu link. Root is `#webhook-deliveries-page`.

## Relationships
- Imports `sweepRoles` from `tests/support/e2e/role-sweep.ts`. That helper does the per-persona walking and assertions. This file only supplies the data it runs on.

## Notes
- The deliveries page is gated on `read WebhookSubscription`. No separate delivery subject is used.
- Routes are hard-coded under the `/en` locale.
- The file doesn't show how `sweepRoles` uses the `menuHref` and `pageRoot` fields. See the helper for that.

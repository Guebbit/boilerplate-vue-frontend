---
source: src/modules/webhooks/enums.ts
source_sha256: 0af39e08e4d51a65ccf47a500b579566a992b97ad51501acd7e583aacf5f55d0
context_sha256: f6c1d31f312837a077c036f2075c039291e07dd61b68ebd4d04bb1f869da2ca4
generated_at: 2026-12-14T11:19:27.706612+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/enums.ts

## Purpose
Re-exports runtime enum constants from the generated API (`@api`) so the webhooks module's templates can branch on them. A `.vue` file may not import `@api` itself, so the enums go through this file, and the module barrel republishes them.

## Key elements
- `WebhookDeliveryStatus`: the webhook delivery states. The delivery log's status filter uses it, and the URL value is closed to this set.
- `WebhookSubscriptionSortItem`: the sort options for the subscriptions list.

## Relationships
- `src/modules/webhooks/index.ts`: the barrel publishes these enums, so siblings import them from `@/modules/webhooks`.
- `WebhookDeliveriesFilters.vue` and `WebhookDeliveries.vue` relate to the delivery status enum. The delivery log's status filter is the described use.
- `WebhooksList.vue` relates to the subscription sort enum, since the subscriptions list's sort is the described use.

## Notes
- The file is a pure re-export. It defines no values of its own, and the enums come from the generated API.
- Only these two enums are re-exported, one at a time, rather than with a wildcard.

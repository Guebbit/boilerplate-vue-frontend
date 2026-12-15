---
source: src/modules/webhooks/types.ts
source_sha256: 05ae2351502941aa4ce9c889f6783a1eb2c3b3a364d9f383e4ef97c4c32d7a64
context_sha256: 526c5db3b7f15bf23e262b8352adf3aef4cfcda6e44ca086e9cda54ac8a57b4f
generated_at: 2026-12-14T11:24:33.359303+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/types.ts

## Purpose
Holds view-only types for the webhooks module. These types wire a view to a presentational component. They are not part of the API contract (`@types`) and are not the store's own state.

## Key elements
- `WebhookDeliveryFilters` is an interface for the delivery log's filter bar state:
  - `subscriptionId?: string` limits results to one subscription's deliveries. When unset, all subscriptions are included.
  - `status?: WebhookDeliveryStatus` limits results to one delivery status. When unset, all statuses are included. The type is imported from `@types`.
  - `page: number` is the 1-based page number. It is the only required field.

## Relationships
- `src/modules/webhooks/components/WebhookDeliveriesFilters.vue` emits this shape as the filter bar state.
- `src/modules/webhooks/views/WebhookDeliveries.vue` mirrors this state into the route's query string.
- `src/modules/webhooks/index.ts` is a graph neighbor of this file. The file content doesn't show how the two interact.
- It depends on `WebhookDeliveryStatus` from `@types` (the API types).

## Notes
- `page` is kept inside the filters on purpose. A stale page belongs to a stale filter set, so the two are tracked together.

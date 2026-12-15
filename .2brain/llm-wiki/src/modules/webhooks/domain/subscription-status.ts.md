---
source: src/modules/webhooks/domain/subscription-status.ts
source_sha256: 96b308f4b074134ce3345e99e8504bfe4094871b5aaabb0d6e23a23792435f97
context_sha256: b50d9445fbd559d25a0137596507404118b6a29919085452787fc19c092ca2c2
generated_at: 2026-12-14T11:19:23.902335+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/domain/subscription-status.ts

## Purpose
Single place where a webhook subscription's three states are distinguished. The server stores `disabledAt` and `autoDisabledAt` (set only when its failure guard disabled the subscription) and derives `enabled`. The UI treats these as three states, because "paused by hand" and "switched off after repeated failures" call for different responses from the user. This file converts between wire fields, status values, and server list filters.

## Key elements
- `SubscriptionStatus`: the union `'enabled' | 'paused' | 'auto-disabled'`.
- `subscriptionStatusOf(subscription)`: takes `Pick<WebhookSubscription, 'enabled' | 'autoDisabledAt'>`. Returns `enabled` if `enabled` is truthy. Otherwise it returns `auto-disabled` if `autoDisabledAt` is set, and `paused` if not.
- `SubscriptionStatusFilter`: interface with optional `enabled` and `autoDisabled` booleans, matching the two server filters.
- `filterOfStatus(status)`: maps a status to server filters.
  - `undefined` → `{}`.
  - `enabled` → `{ enabled: true }`.
  - `paused` → `{ enabled: false, autoDisabled: false }`.
  - `auto-disabled` → `{ enabled: false, autoDisabled: true }`.
- `statusOfFilter(filter)`: inverse of `filterOfStatus`, used for filters that arrive from the URL. Returns `undefined` when the filters don't select exactly one status.

## Relationships
- Imports the `WebhookSubscription` type from `@types`.
- Its neighbors are `SubscriptionStatusChip.vue`, `WebhookTarget.vue`, `WebhooksList.vue`, `index.ts` and `subscription-status.spec.ts`. I can't see their contents, so I can only infer the likely roles. The chip and the two views presumably consume these helpers to display the status and drive the status filter. `index.ts` presumably re-exports the module's API, and the spec presumably covers these functions.

## Notes
- `statusOfFilter` checks `enabled === true` first, then `autoDisabled === true`, then `enabled === false`. Because of this order, `{ enabled: true, autoDisabled: true }` reads as `enabled`. `{ autoDisabled: true }` with no `enabled` reads as `auto-disabled`. `{ autoDisabled: false }` alone reads as `undefined`.
- `paused` is defined as "off, and not disabled by the guard". It is sent as `enabled: false, autoDisabled: false`, not as an absent `autoDisabled`.

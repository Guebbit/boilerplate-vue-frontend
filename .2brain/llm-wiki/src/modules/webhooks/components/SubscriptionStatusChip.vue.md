---
source: src/modules/webhooks/components/SubscriptionStatusChip.vue
source_sha256: f98d89ff3ae4b13c67e1b85dd246e21833466920c857a5b6569e40e45470f80c
context_sha256: 7bc310e4edcc5f0a1d512a11830df4306b18bdfaa00e793e5bfdd722ec7a1ea6
generated_at: 2026-12-14T11:18:40.223536+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/components/SubscriptionStatusChip.vue

## Purpose
A small Vue component that renders a webhook subscription's status as a single chip: enabled, paused by hand, or auto-disabled by the failure guard. The wording and colour are defined here so the list and detail views cannot drift apart.

## Key elements
- **`subscription` prop**: `Pick<WebhookSubscription, 'enabled' | 'autoDisabledAt'>`. Only these two fields are needed.
- **`status` (computed)**: derives the state by calling `subscriptionStatusOf(subscription)`.
- **`STATUS_COLOR`**: maps each `SubscriptionStatus` to a theme colour:
  - `enabled` → `success`
  - `paused` → `secondary`
  - `auto-disabled` → `error`
- **Template**: a `v-chip` with `size="small"` and `variant="tonal"`. Its label is `t('webhook-status.<status>')` via `vue-i18n`.

## Relationships
- **`src/modules/webhooks/domain/subscription-status.ts`**: supplies `subscriptionStatusOf` and the `SubscriptionStatus` type. That file decides which state applies. This component only presents it.
- **`src/modules/webhooks/views/WebhooksList.vue`** and **`src/modules/webhooks/views/WebhookTarget.vue`**: the list and detail views, which this component exists to keep consistent. The file doesn't show how they use it.
- **`src/modules/webhooks/index.ts`**: the module's entry point, which is a graph neighbour. The file doesn't show how it relates to this component.

## Notes
- The chip has `data-test="webhook-status"` and `data-status="<status>"`, which tests can use to find it and read its state.
- Labels come from the i18n keys `webhook-status.enabled`, `webhook-status.paused` and `webhook-status.auto-disabled`. Adding a new `SubscriptionStatus` needs both a `STATUS_COLOR` entry and a matching translation key.
- `STATUS_COLOR` is typed as a `Record` over `SubscriptionStatus`, so a missing colour for a new status is a type error.

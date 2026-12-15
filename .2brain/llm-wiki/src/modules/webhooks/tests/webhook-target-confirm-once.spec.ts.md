---
source: src/modules/webhooks/tests/webhook-target-confirm-once.spec.ts
source_sha256: 7879a3d399c683bcaa053eeead975ef88eb4a0a4421e32871895e4808aac10ab
context_sha256: 5abf115958838e6685d2f49eae2460280be44cbb8b43eaa2ca12dcf16324edba
generated_at: 2026-12-14T11:24:02.657776+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-target-confirm-once.spec.ts

## Purpose
Vitest spec for the `WebhookTarget` view. It checks that the confirm-then-write controls (remove a signing secret, delete the subscription, pause/disable it) ask and write only once when the button is pressed twice before the first answer arrives. It also checks that the page shows or hides controls according to the record's own `actions` flags and status.

## Key elements
- `router`: a memory-history router whose `/:locale` route has children from `collectModuleRoutes(enabledModules)`. It is the real route tree, so the page's links resolve.
- `SUBSCRIPTION`: a seeded `WebhookSubscription` (`sub-1`). It has two secret IDs, with `sec-1` retiring on 2026-01-02, and `actions` that allow everything except `enable`.
- `mountPage()`: sets up the test and returns `{ wrapper, removeSecret, deleteSubscription, disableSubscription, confirm, store }`. It does the following:
  - Adds the subscription record to the webhooks store.
  - Stubs `watchSubscription`, because the record is already cached.
  - Sets `selectedSubscriptionId`.
  - Spies on `removeSecret`, `deleteSubscription` and `disableSubscription`, each resolving.
  - Spies on `useDialogStore().confirm`, which resolves `true`.
  - Mounts `WebhookTarget` with the router, vuetify and i18n plugins.
- `beforeEach`: creates a fresh Pinia, loads the `en` locale, and navigates to `/en/webhooks/subscriptions/sub-1`.
- Describe "a double press…": three cases, each firing two clicks with `Promise.all`. They target `[data-test=webhook-secret-remove]` (the first one), `webhook-delete` and `webhook-disable`. Each asserts that `confirm` and the matching store write were called exactly once.
- Describe "what the page offers…": three cases.
  - Secret retirement cells (`webhook-secret-retires`): the superseded secret shows a date containing "2026", and the newest reads "Current".
  - Auto-disabled subscription: it shows enable but not disable, `webhook-status` has `data-status="auto-disabled"`, and the `webhook-status-intro` text contains "repeated".
  - All `actions` false: none of `webhook-delete`, `-enable`, `-disable`, `-rotate-secret` or `-secret-remove` is rendered.

## Relationships
- `src/modules/webhooks/views/WebhookTarget.vue`: the component under test, driven entirely through `data-test` hooks.
- `src/modules/webhooks/store.ts`: `useWebhooksStore` supplies the seeded record via `addSubscriptionRecord`. Its `watchSubscription`, `removeSecret`, `deleteSubscription` and `disableSubscription` actions are spied on.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the router is built, so the module registry is wired into the core.

## Notes
- The spec relies on `data-test` attributes in the view, so renaming them breaks it.
- `store.addSubscriptionRecord` is called again after mounting in two of the "what the page offers" cases. This overrides the seeded record, and the page reacts to the change.
- Nothing is mocked beyond the store actions and the dialog's `confirm` (from `useDialogStore`).

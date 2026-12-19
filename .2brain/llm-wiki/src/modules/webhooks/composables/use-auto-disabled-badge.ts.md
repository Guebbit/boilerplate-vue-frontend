---
source: src/modules/webhooks/composables/use-auto-disabled-badge.ts
source_sha256: 96fb8191785985a1e98cf407d60edf1cc342de5ca81537ec63363d14512a21df
context_sha256: c48f6fa4cb6ddb18b6a03b7bb743636610c24aaae544786115e8690145c2af8c
generated_at: 2026-12-19T06:23:22.511701+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/composables/use-auto-disabled-badge.ts

## Purpose
Provides the count shown on the webhooks nav entry's badge. The count is the number of webhook subscriptions the failure guard has automatically disabled, which only a person can re-enable. The composable reads the total from the subscriptions list's own total. It only does this for a viewer who is allowed to read subscriptions, and it refreshes on the shared badge triggers.

## Key elements
- `useAutoDisabledBadge(): Ref<number | undefined>` is the only export. Call it once, from the nav entry's `badge` accessor. It returns a ref holding the number to display, or `undefined` while there is nothing to show.
  - It gets the store with `useWebhooksBadgeStore()` and takes `autoDisabledTotal` from it via `storeToRefs`.
  - It registers `useBadgeRefresh` (imported from `src/kernel/use-badge-refresh.ts`) with three parts:
    - `readerId` is a computed value. It is `session.viewer?.id` when `session.can('read', 'WebhookSubscription')` is true, and `undefined` otherwise.
    - `read(forced)` calls `store.loadAutoDisabledTotal(forced)`.
    - `clear()` sets `autoDisabledTotal.value` to `undefined`.

## Relationships
- `badge-store.ts` supplies `useWebhooksBadgeStore`. The store holds `autoDisabledTotal` and the `loadAutoDisabledTotal` loader that this composable wires up and returns.
- `module.ts` and `index.ts` are graph neighbors. Nothing in this file imports them. Per the doc comment, the nav entry's `badge` accessor is the intended caller.

## Notes
- The session store (`useSessionStore`) and `useBadgeRefresh` are imported from outside the webhooks module. The session store provides the permission check and the viewer id. `useBadgeRefresh` owns the refresh triggers and decides when `read` and `clear` run.
- Permission gating happens through `readerId`. A viewer who cannot read `WebhookSubscription` gets `undefined`. What `useBadgeRefresh` does with that value is defined elsewhere, so this file doesn't show whether it triggers `clear`.
- The returned ref is the store's own state ref, not a copy. `clear` writes to it directly.

---
source: src/modules/webhooks/composables/use-auto-disabled-badge.ts
generated_at: 2026-12-14T11:19:11.879997+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/composables/use-auto-disabled-badge.ts

## Purpose
Provides the count shown on the webhooks nav entry: the number of webhook subscriptions the failure guard has automatically disabled, which only a person can re-enable. The count comes from the subscriptions list's own total and is only loaded for a viewer who may read subscriptions. It refreshes on the shared badge triggers.

## Key elements
- `useAutoDisabledBadge(): Ref<number | undefined>` is the only export. Call it once, from the nav entry's `badge` accessor. It returns the store's `autoDisabledTotal` ref, which is `undefined` while there is nothing to show.
  - It wires up `useBadgeRefresh` with these options:
    - `readerId`: a computed that returns `session.viewer?.id` when `session.can('read', 'WebhookSubscription')`, and `undefined` otherwise.
    - `read(forced)`: delegates to `store.loadAutoDisabledTotal(forced)`.
    - `clear()`: resets `autoDisabledTotal` to `undefined`.

## Relationships
- `badge-store.ts` (imported as `../badge-store`): supplies `useWebhooksBadgeStore`. The composable reads `autoDisabledTotal` from it via `storeToRefs` and calls its `loadAutoDisabledTotal` action.
- `module.ts` and `index.ts` in the same module sit next to this file in the dependency graph. The doc comment says the nav entry's `badge` accessor calls this composable. This file does not import either of them.

## Notes
- The composable also depends on `useSessionStore` (from `@/infrastructure/session.ts`) for the permission check and viewer id, and on `useBadgeRefresh` (from `@/kernel/use-badge-refresh.ts`) for the shared refresh triggers. `useBadgeRefresh` calls back into `read` and `clear`.
- The composable returns the store's ref directly, so `clear` writes to the store state.
- The `readerId` value is `undefined` when the viewer lacks read permission. The file does not show how `useBadgeRefresh` handles that value, so it is only an inference that it disables or clears the badge.
- The `forced` argument is passed straight through to the store's loader.

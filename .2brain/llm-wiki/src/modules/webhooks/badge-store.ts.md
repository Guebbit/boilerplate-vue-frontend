---
source: src/modules/webhooks/badge-store.ts
source_sha256: 007a10c77b649ee88a576485c1bd37d55e5597f170a04a2df84a10379e38fb7e
context_sha256: e0c23b83b889baac65ba0bd576c820f578d8756989668afcd363599985ae532c
generated_at: 2026-12-19T06:23:12.135655+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/badge-store.ts

## Purpose
A small Pinia store that holds only the count shown on the webhooks nav badge: how many webhook subscriptions the failure guard has auto-disabled. It is separate from the CRUD store in `store.ts` so the shell's entry chunk, which runs the badge accessor, doesn't pull in the generated schemas. Those schemas must stay in the webhooks route chunk.

## Key elements
- **`useWebhooksBadgeStore`**: Pinia store with the id `'webhooks-badge'`, defined with the setup syntax.
- **`autoDisabledTotal`**: a `ref<number>()`. It is `undefined` until the count is read, and after sign-out.
- **`loadAutoDisabledTotal(forced = false)`**: fetches the count and returns a `Promise<void>`.
  - It calls `listWebhookSubscriptions({ pageSize: 1, autoDisabled: true }, asPassive())`. One row is enough because only `meta.totalItems` is read.
  - The request goes through `fetchAny` from `useStructureRestApi`, with the shared `queryClient` and `resourceKey: 'webhooks-badge'`.
  - The cache key is `['auto-disabled-total', viewerId ?? 'guest']`, taken from `useSessionStore().viewer?.id`.
  - `staleTime` is `BADGE_FRESH_MS`. Passing `forced = true` skips the freshness window.
  - If a page comes back, `autoDisabledTotal` is set to `page.meta.totalItems`.

## Relationships
- Neighbors `src/modules/webhooks/composables/use-auto-disabled-badge.ts` and `src/modules/webhooks/index.ts` are in the dependency graph with this file. The file content does not show how they use it.

## Notes
- Requests are marked passive (`asPassive()`) because the app triggers them, not the person.
- `fetchAny` is used because the count is not a record. The `WebhookSubscription` generic on the REST slice is only there to satisfy the toolkit.
- The cache key includes the viewer id, or `'guest'` when there is no viewer, so cached counts are not shared across users.
- The comment says the count resets to `undefined` after sign-out, but nothing in this file does that reset.

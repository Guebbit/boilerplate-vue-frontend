---
source: src/modules/webhooks/badge-store.ts
generated_at: 2026-12-14T11:18:30.477705+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/badge-store.ts

## Purpose
A small Pinia store that holds only the count shown on the webhooks nav badge: how many webhook subscriptions the failure guard has auto-disabled. It is separate from the CRUD store (`store.ts`) on purpose. The badge accessor runs in the shell's entry chunk, and the CRUD store pulls in the generated schemas, which must stay in the webhooks route chunk.

## Key elements
- **`useWebhooksBadgeStore`**: Pinia setup store with id `webhooks-badge`.
- **`autoDisabledTotal`**: `ref<number>()`. It is `undefined` until the count is read, and again after sign-out.
- **`loadAutoDisabledTotal(forced = false)`**: Fetches the count and stores it in `autoDisabledTotal`.
  - It calls `listWebhookSubscriptions({ pageSize: 1, autoDisabled: true }, asPassive())` and reads only `meta.totalItems`, so one row is enough.
  - The call goes through the toolkit's `fetchAny`, with the query key `['auto-disabled-total', viewerId ?? 'guest']` and `staleTime: BADGE_FRESH_MS`.
  - `forced` skips the freshness window.
  - `asPassive()` marks the request as app-initiated rather than user-initiated.
  - If the fetch resolves with no page, the stored value is left unchanged.

## Relationships
- **`src/modules/webhooks/composables/use-auto-disabled-badge.ts`** and **`src/modules/webhooks/index.ts`** are its graph neighbors. Neither file's content is shown, so how they use the store is not described here.
- The file also imports from the following modules, which are not graph neighbors:
  - `@/infrastructure/session.ts`: `useSessionStore().viewer?.id` scopes the query key per user.
  - `@/infrastructure/query-client.ts`: supplies the shared `queryClient`.
  - `@/infrastructure/http/passive.ts`: supplies `asPassive`.
  - `@/kernel/use-badge-refresh.ts`: supplies `BADGE_FRESH_MS`.
  - `@api` and `@types`: supply `listWebhookSubscriptions` and the `WebhookSubscription` type.
  - `@guebbit/vue-toolkit`: supplies `useStructureRestApi`, used only for `fetchAny`.

## Notes
- `useStructureRestApi` is configured with `resourceKey: 'webhooks-badge'`, but the count is not a record, so only `fetchAny` is used.
- Do not import `store.ts` or the generated schemas here. Doing so would pull them into the shell's entry chunk.
- The query key includes the viewer id, falling back to `'guest'`. Cached counts are therefore not shared between users.
- The doc comment says the value is `undefined` after sign-out, but this file has no reset logic. Any clearing must happen elsewhere.

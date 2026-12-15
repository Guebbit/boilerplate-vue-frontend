---
source: src/modules/webhooks/tests/webhook-deliveries-rows.spec.ts
source_sha256: 0f03ab6f672b27837b5e4d8dde129c7c76c29ef50c35b6ff82731a6fca697f59
context_sha256: 9134669c762f3d9a4ff2d3ce6cb238b9dc185e7b96dd2a48db81208d97e23d2e
generated_at: 2026-12-14T11:23:33.730236+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-deliveries-rows.spec.ts

## Purpose
Vitest spec for the row rendering of the webhook delivery log. It mounts `WebhookDeliveriesFilters` and checks the `data-test` hooks on each row, so other specs can assert that a delivery for an event type exists without depending on its status. The status stays `pending` where no broker runs. The spec also covers the Replay and Refresh controls and the per-row link to the delivery's subject record.

## Key elements
- **`router`**: a memory-history vue-router with `Home`, `NoteTarget` (`/:locale?/notes/:id`) and `UserTarget` (`/:locale?/users/:id`). The two target routes carry `meta.access: 'auth'` and `meta.can` (`['read','Note']` and `['read','User']`).
- **`signInWith(rules)`**: signs in a test viewer (`staff@example.com`, role `manager`) and sets tenant abilities to the given `['read', 'Note' | 'User']` rules, with empty platform abilities.
- **`beforeEach`**: creates a fresh Pinia and registers event targets (`note` → `NoteTarget`, `user` → `UserTarget`, `user.erased` → `false`). It then signs in with only `read Note`.
- **`delivery(id, eventType)`**: builds a minimal `WebhookDelivery`. It uses status `pending`, `actions.replay: true`, `eventId` of `evt-<id>` and `subscriptionId` of `sub-1`.
- **`subjectOf(row)`**: mounts the component with one row and returns the `[data-test=webhook-delivery-subject]` wrapper.
- **Row tests**:
  - Every row has `webhook-delivery-row` and shows its event type.
  - `webhook-delivery-event-id` shows the event id, which the receiver sees as `webhook-id`.
  - The Refresh button emits `refresh` and not `search`.
  - Replay is offered on an `in_flight` row and emits `replay` with the delivery id.
  - Replay is hidden when `actions.replay` is false.
- **Record link tests** (`describe('the record link')`): the link appears only when all of these hold:
  - The row has a `subjectId`.
  - The viewer may read the target type.
  - The event family is registered.
  - The family is not mapped to `false` (`user.erased`).

  A `note.*` row links to `/notes/note-7`, and `webhook-delivery-event` inside the link shows the event type. A `user.updated` row links to `/users/user-3` only after `signInWith([['read','User']])`.

## Relationships
- **`WebhookDeliveriesFilters.vue`**: the component under test. It is mounted with the props `deliveries`, `total`, `pages`, `loading`, `subscriptions` and `replayingIds`, and it emits `refresh`, `search` and `replay`.
- **`tests/support/unit/mounted-vm.ts`**: supplies `nextRenderTick`, which is awaited after each mount.
- **`tests/support/unit/fake-session.ts`**: supplies `signInForTest`, which `signInWith` calls before it fills in the viewer and abilities on the session store.

## Notes
- The spec file is named "rows", but the component is `WebhookDeliveriesFilters`. The describe block uses the component name.
- Most tests repeat the same mount props inline. Only the record-link tests go through `subjectOf`.
- The router's `access`/`can` meta mirrors the rules declared in `src/modules/notes/routes.ts` and `src/modules/users/routes.ts`, and the link tests rely on it. A visitor without the ability sees no link even for a known family.

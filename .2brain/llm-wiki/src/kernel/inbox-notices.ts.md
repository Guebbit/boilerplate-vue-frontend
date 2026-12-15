---
source: src/kernel/inbox-notices.ts
source_sha256: 2f39465dd0f897ee46f4a9d59cdf8873a48c474ac21b0d693ba301e9f9705d0e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:04:40.671875+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/inbox-notices.ts

## Purpose
Exposes a small reactive reader over the bell's notices. The inbox-filling module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads those rows back so a sibling, such as a counter, can follow the inbox without importing the module that fills it.

## Key elements
- `InboxNotice` (interface): the minimal shape a reader needs from one row.
  - `code`: the row's code, e.g. `notifications.staff.task-opened`.
  - `readAt?`: when the owner opened the bell past it. It is absent while the row is unread.
- `useInboxNotices()`: returns a `ComputedRef<InboxNotice[]>`. It reads `persistentMessages` from `useNotificationsStore()` (via `storeToRefs`). It keeps only messages whose `meta.source === 'inbox'` and maps each to `meta.notification` cast as `InboxNotice`. The doc comment says the list is newest first and empty when the inbox holds nothing.

## Relationships
No graph neighbors. The only dependencies are external: `vue` (`computed`), `pinia` (`storeToRefs`) and `useNotificationsStore` from `@guebbit/vue-toolkit`. By design it does not import the inbox-filling module. It relies on the `meta` stamp convention instead.

## Notes
- The `source: 'inbox'` stamp is the only check. `meta.notification` is cast to `InboxNotice` without validation, so the inbox store must write it in that shape.
- Messages without that stamp, or without `meta`, are skipped.
- The ordering ("newest first") is described in the doc comment. The code does not sort and keeps the store's order.

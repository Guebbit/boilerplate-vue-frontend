---
source: src/kernel/inbox-notices.ts
source_sha256: 2f39465dd0f897ee46f4a9d59cdf8873a48c474ac21b0d693ba301e9f9705d0e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:16:34.661251+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/inbox-notices.ts

## Purpose
Provides a read-only view of the notification inbox for code that must not import the module that fills it. The inbox module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads that stamp plus the row's `code` and `readAt`, so a counter (such as the bell) can follow the inbox without depending on the filling module.

## Key elements
- **`InboxNotice`** (interface): the minimal shape a reader needs from one row.
  - `code`: the row's code, e.g. `notifications.staff.task-opened`.
  - `readAt?`: when the owner opened the bell past it. It is absent while the row is unread.
- **`useInboxNotices()`**: a composable that returns a `ComputedRef<InboxNotice[]>`.
  - It reads `persistentMessages` from `useNotificationsStore()` (`@guebbit/vue-toolkit`) via `storeToRefs`.
  - It keeps only messages whose `meta.source === 'inbox'` and maps each to `meta.notification` cast as `InboxNotice`.
  - The list is reactive, newest first, and empty when the inbox holds nothing.

## Relationships
The dependency graph lists no neighbors. Its only imports are external: `vue`, `pinia`, and the notifications store from `@guebbit/vue-toolkit`. The inbox-filling module is deliberately not imported, so this file has no code-level link to it.

## Notes
- The `meta.notification` value is cast to `InboxNotice` without validation. The `source` stamp is the only guarantee that the shape is right.
- "Newest first" ordering comes from the toolkit's `persistentMessages` order. This file does not sort.
- Messages without the `'inbox'` stamp are silently skipped.

---
source: tests/unit/kernel/inbox-notices.spec.ts
generated_at: 2026-12-14T12:27:37.638859+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Vitest unit test for the kernel's `useInboxNotices` composable (imported via the `@/kernel/inbox-notices.ts` alias). It checks that the kernel reads, from the `@guebbit/vue-toolkit` notifications store, only the messages that the inbox stamped.

## Key elements
- **`put(id, code, readAt?)`**: test helper that adds one persistent message to the toolkit's `useNotificationsStore()` through `addMessage`. It sets `meta: { source: 'inbox', notification: { id, code, readAt } }`, which is the shape the inbox store writes.
- **`beforeEach`**: calls `setActivePinia(createPinia())`, so each test starts with a fresh store.
- **Test `lists only the messages the inbox stamped`**:
  - Adds one inbox-stamped message with code `notifications.staff.task-opened`.
  - Adds a second message with `meta.source: 'something-else'` and the same code.
  - Runs `useInboxNotices()` inside `effectScope().run(...)`.
  - Expects the mapped codes to equal only `['notifications.staff.task-opened']`, so the foreign message is excluded.

## Relationships
- Imports `useInboxNotices` through the `@/kernel/inbox-notices.ts` alias. This is the unit under test, and it is not a graph neighbor of this file.
- Uses `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit` to seed data.
- Does not import the notifications module or the inbox store. The module doc says it writes messages the same way the notifications module does, so no sibling module is needed.

## Notes
- The file's own doc comment says no sibling module is imported. This is why the test seeds the toolkit store directly instead of using the inbox store.
- `useInboxNotices()` returns something with a `.value` (a ref or computed). The test reads it inside an `effectScope`, which gives the composable an active scope outside a component.
- Filtering is on `meta.source === 'inbox'`. The test only covers that case. It doesn't cover `readAt` handling, even though `put` accepts a `readAt` argument.

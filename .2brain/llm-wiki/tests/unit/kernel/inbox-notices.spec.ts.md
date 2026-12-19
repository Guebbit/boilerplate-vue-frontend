---
source: tests/unit/kernel/inbox-notices.spec.ts
generated_at: 2026-12-19T04:44:40.326900+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
A Vitest unit test for the kernel's `useInboxNotices` composable. It checks that the kernel reads from the toolkit's notifications store only the messages stamped by the inbox (`meta.source: 'inbox'`), ignoring messages from other sources. Messages are written directly into the toolkit store, in the same shape the notifications module uses, so the test imports no sibling module.

## Key elements
- `put(id, code, readAt?)`: a helper that calls `useNotificationsStore().addMessage(...)`. It adds a persistent message (duration `-1`, type `EToastType.PRIMARY`) with `meta: { source: 'inbox', notification: { id, code, readAt } }`.
- `beforeEach`: sets a fresh Pinia with `setActivePinia(createPinia())` so each test gets an isolated store.
- Test `'lists only the messages the inbox stamped'`:
  - Adds one inbox message with code `notifications.staff.task-opened`.
  - Adds a second message with `meta.source: 'something-else'` and the same code.
  - Runs `useInboxNotices()` inside `effectScope().run(...)`.
  - Expects the `.value` list, mapped to `code`, to equal only `['notifications.staff.task-opened']`.

## Relationships
- The file has no graph neighbors, so no other file in the dependency graph is tied to it.
- It imports `useInboxNotices` from `@/kernel/inbox-notices.ts`, the unit under test.
- It imports `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit` to seed data.
- It uses `pinia` and `vue` (`effectScope`) to provide the store context and reactive scope.
- It does not import the notifications module or the inbox store. It only imitates the shape they write.

## Notes
- `useInboxNotices()` returns a ref-like value (the test reads `.value`), and it is called inside an `effectScope`.
- The `readAt` parameter of `put` is not used by the current test.
- The filter is on `meta.source` alone. The second message carries a `notification` payload but is still excluded.

---
source: tests/unit/kernel/inbox-notices.spec.ts
generated_at: 2026-12-14T09:12:10.677342+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Unit test for the kernel's `useInboxNotices` composable (imported from `@/kernel/inbox-notices.ts`). It checks that the composable returns only messages in the toolkit notifications store that were stamped by the inbox (`meta.source: 'inbox'`), so the kernel can read the "bell" without importing the notifications module.

## Key elements
- `put(id, code, readAt?)`: test helper. It adds a persistent message to the `@guebbit/vue-toolkit` `useNotificationsStore()` via `addMessage('text', EToastType.PRIMARY, -1, {...})`. It sets `meta: { source: 'inbox', notification: { id, code, readAt } }`, mimicking how the notifications module writes inbox rows.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test starts with an empty store.
- Test `lists only the messages the inbox stamped`: adds one inbox row (`notifications.staff.task-opened`) and one row with `meta.source: 'something-else'`. It runs `useInboxNotices()` inside `effectScope().run(...)` and expects `.value` mapped to `code` to equal only `['notifications.staff.task-opened']`.

## Relationships
- No graph neighbors. The file's only link to the code under test is the `@/kernel/inbox-notices.ts` import of `useInboxNotices`.
- Depends on `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit`, plus `pinia` and `vue` (`effectScope`).
- Deliberately imports no sibling or notifications module. Rows are built by hand in the same shape.

## Notes
- `useInboxNotices()` is called inside an `effectScope`, and its result is read through `.value` (a ref or computed).
- The test only covers source filtering. `readAt` is accepted by `put` but not asserted.

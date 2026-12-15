---
source: tests/unit/kernel/inbox-notices.spec.ts
generated_at: 2026-12-15T05:37:33.271177+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Unit test for the kernel's `useInboxNotices` composable (`src/kernel/inbox-notices.ts`). It checks that the kernel reads from the toolkit's notifications store only the messages stamped by the inbox (`meta.source: 'inbox'`). Test messages are written directly into the store in the same shape the notifications module uses, so no sibling module is imported.

## Key elements
- `put(id, code, readAt?)`: helper that calls `useNotificationsStore().addMessage(...)` with `EToastType.PRIMARY`, a duration of `-1`, `persistent: true` and `meta: { source: 'inbox', notification: { id, code, readAt } }`. This imitates an inbox-written row.
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test starts with an empty store.
- Test `lists only the messages the inbox stamped`:
  - Adds one inbox row with code `notifications.staff.task-opened`.
  - Adds a second row with `meta.source: 'something-else'` that has the same notification code.
  - Runs `useInboxNotices()` inside `effectScope().run(...)`.
  - Expects the result's `.value` to map to only `['notifications.staff.task-opened']`.

## Relationships
- Has no graph neighbors.
- Imports `useInboxNotices` from the kernel module (`@/kernel/inbox-notices.ts`), which is the unit under test. The result is read as a `.value` array of items with a `code` field.
- Uses `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit` to seed the store.
- Uses `pinia` for store setup, `vue`'s `effectScope` to run the composable, and `vitest` for the test framework.

## Notes
- The composable is called inside an `effectScope` because it is used outside a component. This suggests it relies on reactive primitives such as `computed`.
- The file's only test covers source filtering. `readAt` is accepted by `put` but is not exercised by the test.

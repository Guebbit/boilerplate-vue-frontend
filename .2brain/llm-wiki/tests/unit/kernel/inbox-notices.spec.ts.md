---
source: tests/unit/kernel/inbox-notices.spec.ts
generated_at: 2026-12-19T06:42:24.661325+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Unit test for the kernel's `useInboxNotices` composable. It checks that the composable returns only the messages the inbox stamped in the `@guebbit/vue-toolkit` notifications store. Test rows are written directly into the toolkit store, in the same shape the notifications module uses (persistent, `meta.source: 'inbox'`). This means the test imports no sibling module.

## Key elements
- `put(id, code, readAt?)`: test helper. It calls `useNotificationsStore().addMessage('text', EToastType.PRIMARY, -1, …)` with `persistent: true` and `meta: { source: 'inbox', notification: { id, code, readAt } }`. It simulates a row written by the inbox store.
- `beforeEach`: sets a fresh Pinia with `setActivePinia(createPinia())`, so each test starts with an empty store.
- `describe('reading the bell from the kernel')` with one test, `lists only the messages the inbox stamped`:
  - Adds an inbox row with code `notifications.staff.task-opened`.
  - Adds a second message with `meta.source: 'something-else'`.
  - Runs `useInboxNotices()` inside `effectScope().run(...)`.
  - Expects the mapped `code` list to equal `['notifications.staff.task-opened']`.

## Relationships
- The file has no graph neighbors (no dependency-graph links to other files in the wiki).
- Outside the graph, it imports `useInboxNotices` from `@/kernel/inbox-notices.ts` (the module under test), and `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit`.
- Uses Pinia for store setup, Vue's `effectScope` to run the composable, and Vitest as the runner.
- The module doc comment says the notifications module is deliberately not imported. The test duplicates its message shape instead.

## Notes
- `useInboxNotices()` returns something with a `.value` (a ref or computed) whose items expose `code`.
- The test only exercises filtering by `meta.source`. The `readAt` parameter of `put` is not used in the current test.
- The fixture shape (`persistent`, `meta.source: 'inbox'`, `meta.notification`) must be kept in sync by hand with what the notifications module writes.

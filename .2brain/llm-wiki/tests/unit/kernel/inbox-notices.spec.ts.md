---
source: tests/unit/kernel/inbox-notices.spec.ts
source_sha256: 988c08c65b0f997b12bdc0c10351f8fcff8f08c78db6e15d8d2c8348ab8bfaa5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:32:13.945671+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Unit test for the kernel's `useInboxNotices` composable (`src/kernel/inbox-notices.ts`). It checks that the kernel only sees messages stamped by the inbox in the toolkit's notifications store. Messages are written directly into that store, in the same shape the notifications module uses, so the test imports no sibling module.

## Key elements
- `put(id, code, readAt?)`: test helper. It calls `useNotificationsStore().addMessage('text', EToastType.PRIMARY, -1, …)` with `id`, `persistent: true` and `meta: { source: 'inbox', notification: { id, code, readAt } }`. `readAt` is omitted for unread rows.
- `beforeEach`: sets a fresh Pinia with `setActivePinia(createPinia())`, so each test starts with an empty store.
- `describe('reading the bell from the kernel')` has one test, "lists only the messages the inbox stamped":
  - It adds one inbox row with code `notifications.staff.task-opened`.
  - It adds a second row with `meta.source: 'something-else'`, which carries the same code.
  - It runs `useInboxNotices()` inside `effectScope().run(...)` and expects the mapped `code`s to equal only `['notifications.staff.task-opened']`. The foreign-source row is therefore filtered out.

## Relationships
- No graph neighbors. The file is self-contained.
- Tests `useInboxNotices`, imported through the `@/kernel/inbox-notices.ts` alias. The result is read via `.value`, so it is a ref or computed-like list of notification objects with a `code`.
- Uses `useNotificationsStore` and `EToastType` from `@guebbit/vue-toolkit` as the backing store.
- Uses Pinia and Vue's `effectScope`, with Vitest as the runner.

## Notes
- The filter is on `meta.source === 'inbox'`. Messages from other sources are ignored even if their `notification.code` matches.
- The composable is called inside an `effectScope` because it is used outside a component. The scope is never stopped in this test.
- `put` accepts `readAt`, but this test does not use it. Read/unread behavior is not tested here.

---
source: tests/unit/kernel/inbox-notices.spec.ts
source_sha256: 988c08c65b0f997b12bdc0c10351f8fcff8f08c78db6e15d8d2c8348ab8bfaa5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:58:06.591360+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/inbox-notices.spec.ts

## Purpose
Unit test for the kernel's `useInboxNotices` composable. It checks that the kernel reads from the toolkit's notification store only the messages the inbox stamped. The test writes messages into the store directly, in the same shape the notifications module uses, so it doesn't import any sibling module.

## Key elements
- `put(id, code, readAt?)`: test helper. It calls `useNotificationsStore().addMessage('text', EToastType.PRIMARY, -1, {...})`. The message is persistent and has `meta: { source: 'inbox', notification: { id, code, readAt } }`. This is the shape of an inbox-written row.
- `beforeEach`: calls `setActivePinia(createPinia())`, so each test starts with a fresh store.
- `describe('reading the bell from the kernel')` has one test, `lists only the messages the inbox stamped`:
  - It adds one inbox row with code `notifications.staff.task-opened`.
  - It adds a second persistent message with `meta.source: 'something-else'` and the same code.
  - It runs `useInboxNotices()` inside `effectScope().run(...)`, maps the result `.value` to `code`, and expects only `['notifications.staff.task-opened']`.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its imports are external to the graph: `@guebbit/vue-toolkit` (`EToastType`, `useNotificationsStore`, used as the data source), `pinia`, `vue` (`effectScope`) and `vitest`.
- It also imports the unit under test, `useInboxNotices` from `@/kernel/inbox-notices.ts`.

## Notes
- Filtering is by `meta.source === 'inbox'`. A message with another source is excluded even when its `notification.code` matches.
- `useInboxNotices()` returns a ref-like value (the test reads `.value`) that is a list of notification objects with a `code`.
- The test calls the composable inside `effectScope().run(...)`, so any reactive effects it creates run inside a scope.
- `readAt` is accepted by `put`, but this test doesn't use it.

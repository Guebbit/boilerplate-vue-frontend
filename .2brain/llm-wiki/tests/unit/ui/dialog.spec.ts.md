---
source: tests/unit/ui/dialog.spec.ts
generated_at: 2026-12-14T09:27:00.387006+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Unit tests for the dialog store (`useDialogStore`, imported via the `@/ui/dialog.ts` alias), a queue of confirmation questions where each question is answered by exactly one promise. The tests exercise the store directly, with no component tree, because the host component is a thin Vuetify wrapper and the behavioral contract lives in the store.

## Key elements
- `beforeEach`: installs a fresh Pinia (`setActivePinia(createPinia())`) so each test starts with an empty store.
- `useDialogStore` test cases:
  - **Queueing**: `confirm({ message, color })` adds an entry to `store.queue` for the host to render.
  - **Link passthrough**: an optional `link` (`to`, `label`, `note`) is carried through unchanged. When it is omitted, the queue entry has no `link` property.
  - **Accept**: `answer(true)` resolves the pending `confirm` promise with `true`.
  - **Decline or dismiss**: `answer(false)` resolves it with `false`.
  - **Ordering**: questions are answered first-in, first-out, and one `answer` call settles only one question. The second stays in the queue until it is answered.
  - **`declineAll()`**: resolves every pending question with `false` and empties the queue.
  - **Empty answer**: calling `answer(true)` with nothing queued does not throw.

## Relationships
This file has no graph neighbors. Its only import from the application code is `useDialogStore` (via the `@/ui/dialog.ts` alias), the store under test. Everything else comes from `vitest` and `pinia`.

## Notes
- `confirm` never rejects. A dismissal is expressed as `false`, which is why the tests that don't await the promise use `void` with an eslint-disable for `no-floating-promises`.
- Several tests return the `expect(...).resolves` or `Promise.all` chain instead of using `async`/`await`, so the test runner waits on the promise.

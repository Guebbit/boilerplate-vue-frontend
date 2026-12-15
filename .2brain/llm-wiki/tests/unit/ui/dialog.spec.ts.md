---
source: tests/unit/ui/dialog.spec.ts
generated_at: 2026-12-15T05:41:08.576343+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for the dialog store (`useDialogStore` from `src/ui/dialog.ts`, imported as `@/ui/dialog.ts`). The store is a queue of questions, each answered by exactly one promise. The tests exercise the store directly, with no component tree, because the host component is a thin Vuetify wrapper and the contract lives in the store.

## Key elements
- `beforeEach`: activates a fresh Pinia instance (`setActivePinia(createPinia())`) so each test starts with an empty store.
- `describe('useDialogStore')` covers these behaviors:
  - **Queuing:** `confirm({ message, color })` puts one entry in `store.queue` for the host to render.
  - **Link:** `confirm` carries an optional `link` (`{ to, label, note }`) through to the queued entry unchanged. When no link is given, the entry has no `link` property.
  - **Answering:** `answer(true)` resolves the `confirm` promise with `true`. `answer(false)` resolves it with `false`, which is also how a decline or dismissal is reported.
  - **Ordering:** each `answer` call resolves only the oldest pending question, in the order asked. After the first answer, the second question is still in the queue. Once both are answered, the queue is empty.
  - **`declineAll()`:** resolves every pending question with `false` and empties the queue.
  - **Empty queue:** `answer(true)` with nothing asked does not throw.

## Relationships
The file has no graph neighbors. Its only codebase import is `useDialogStore`, from the store under test. Its header comment refers to a Vuetify host component, but the tests don't import or render it.

## Notes
- Some tests call `void store.confirm(...)` with an `eslint-disable` for `no-floating-promises`. The stated reason is that `confirm` settles with the viewer's answer and never rejects.
- Tests that check resolution return the `expect(...).resolves` or `Promise.all` promise, so Vitest awaits it.

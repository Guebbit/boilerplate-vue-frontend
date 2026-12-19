---
source: tests/unit/ui/dialog.spec.ts
generated_at: 2026-12-19T04:48:25.804461+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for the dialog store (`useDialogStore`, imported from `src/ui/dialog.ts` via the `@/ui/dialog.ts` alias). The store is a queue of questions, each answered by exactly one promise. The tests exercise the store directly, with no component tree. The host component is described as a thin Vuetify wrapper, so the contract lives in the store: `confirm` resolves the viewer's answer and only theirs, in order, and a dismissal is a `false`.

## Key elements
- **`beforeEach`**: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test starts with an empty store.
- **Queueing test**: `confirm({ message, color })` adds an entry to `store.queue` that matches the given options.
- **Link test**: a `link` (`to`, `label`, `note`) is carried through to the queue entry unchanged. An entry created without a link has no `link` property.
- **Accept and decline tests**: `answer(true)` resolves the pending `confirm` promise with `true`, and `answer(false)` resolves it with `false`. The decline test is titled "declines or dismisses", but it only calls `answer(false)`.
- **Ordering test**: with two questions queued, each `answer()` call settles only the oldest. After the first answer the queue holds just the second question. The results come out as `[false, true]`, and the queue ends empty.
- **`declineAll` test**: resolves every pending question with `false` and empties the queue.
- **Empty-queue test**: `answer(true)` with nothing queued does not throw.

## Relationships
The graph lists no neighbors for this file. It imports `useDialogStore` from the dialog store module (`@/ui/dialog.ts`) and uses its `confirm`, `answer`, `declineAll` and `queue` members. Beyond that it uses `vitest` and `pinia`.

## Notes
- Tests that only inspect the queue call `void store.confirm(...)` with an `eslint-disable` for `no-floating-promises`. The comment on each says `confirm` settles with the viewer's answer and never rejects.
- The async tests return their `expect(...).resolves` or `Promise.all` chain, so Vitest waits for it.

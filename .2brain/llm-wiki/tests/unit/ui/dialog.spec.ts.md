---
source: tests/unit/ui/dialog.spec.ts
source_sha256: 1f5c95b1ffa5b30f8fca73e4914d3b62f2ec9c0f9a8a097d88f0321b1be6e990
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:33:05.507579+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for the dialog store (`useDialogStore`, imported from `src/ui/dialog.ts` via the `@/ui/dialog.ts` alias). The store is a queue of questions, each answered by exactly one promise. The tests deliberately use no component tree. The host is described as a thin Vuetify wrapper, so the contract lives in the store: `confirm` resolves the viewer's answer and only theirs, in order, and a dismissal resolves `false`.

## Key elements
- `beforeEach`: installs a fresh Pinia (`setActivePinia(createPinia())`) so each test gets an isolated store.
- Queueing test: `confirm({ message, color })` adds one entry to `store.queue` for the host to render.
- Link test: a `link` (`to`, `label`, `note`) is carried into the queue entry unchanged. An entry created without a link has no `link` property.
- Accept and decline tests: `answer(true)` resolves the `confirm` promise with `true`. `answer(false)` resolves it with `false`, which is also how a dismissal is treated.
- Ordering test: with two pending questions, each `answer` call resolves only the oldest one, and the queue shrinks by one per call. Answering `false` then `true` gives `[false, true]`.
- `declineAll()` test: resolves every pending question with `false` and empties the queue.
- Empty-queue test: `answer(true)` with nothing asked does not throw.

## Relationships
The file has no graph neighbors. Its only codebase import is `useDialogStore`, the module under test, from `src/ui/dialog.ts`. It does not touch the Vuetify host component.

## Notes
- Tests that don't await a `confirm` promise use `void` with an `eslint-disable` for `no-floating-promises`. The comment gives the reason: `confirm` settles with the viewer's answer and never rejects.
- Async assertions return the promise (`return expect(...).resolves...` or `Promise.all(...).then(...)`) instead of using `async`/`await`.

---
source: tests/unit/ui/dialog.spec.ts
generated_at: 2026-12-14T12:43:11.965729+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for `useDialogStore` (imported from `src/ui/dialog.ts` via the `@/ui/dialog.ts` alias), a Pinia store that holds a queue of confirmation questions, each answered by exactly one promise. The tests define the store's contract without mounting any component tree. The host is described as a thin Vuetify wrapper, so the behavior lives in the store.

## Key elements
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test gets an isolated store.
- Queueing test: `confirm({ message, color })` adds one entry to `store.queue`, and the entry keeps the passed fields.
- Link test: an optional `link` (`{ to, label, note }`) is passed through to the queued entry unchanged. When no link is given, the entry has no `link` property.
- Accept and decline tests: `answer(true)` resolves the `confirm` promise to `true`, and `answer(false)` resolves it to `false`.
- Ordering test: questions are answered first in, first out, and one `answer` call answers one question. After the first answer, only the second question remains in the queue.
- `declineAll()` test: every pending question resolves `false` and the queue is emptied.
- Empty-queue test: calling `answer(true)` with nothing queued does not throw.

## Relationships
The file has no graph neighbors. Its only project import is `useDialogStore`, from the `@/ui/dialog.ts` alias. It also uses `vitest` and `pinia` directly.

## Notes
- The `confirm` promise never rejects. A dismissal is reported as `false`, which is why the tests that don't await the result use `void` with an eslint-disable for `no-floating-promises`.
- Several tests return their `expect(...).resolves` or `Promise.all` chain instead of using `async`/`await`.

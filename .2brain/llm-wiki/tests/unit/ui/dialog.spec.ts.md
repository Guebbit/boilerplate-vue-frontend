---
source: tests/unit/ui/dialog.spec.ts
source_sha256: 1f5c95b1ffa5b30f8fca73e4914d3b62f2ec9c0f9a8a097d88f0321b1be6e990
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:01:27.483184+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for `useDialogStore` (`src/ui/dialog.ts`), a Pinia store that holds a queue of confirmation questions, each answered by exactly one promise. The tests exercise the store directly, with no component tree. The host component is described as a thin Vuetify wrapper, so the behavioral contract lives in the store. That contract is that `confirm` resolves with the viewer's answer and only theirs, in order, and that a dismissal counts as `false`.

## Key elements
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so each test gets an isolated store.
- `queues the question for the host to render`: `confirm({ message, color })` adds one entry to `store.queue` that matches the given options.
- `carries the link and its note to the host, and none by default`: a `link` option (`to`, `label`, `note`) is passed through unchanged. An entry created without `link` has no `link` property.
- `resolves true when the viewer accepts` / `resolves false when the viewer declines or dismisses`: `store.answer(true|false)` settles the pending `confirm` promise with that value.
- `answers questions in the order they were asked, one click each`: each `answer()` call resolves only the oldest pending question. The rest stay in the queue.
- `declines every pending question at once and empties the queue`: `declineAll()` resolves all pending questions with `false` and clears the queue.
- `ignores an answer with nothing asked`: `answer()` on an empty queue does not throw.

## Relationships
The file has no graph neighbors. It imports `useDialogStore` from the store module, aliased as `@/ui/dialog.ts`, and uses `vitest` and `pinia` as external dependencies.

## Notes
- Tests that don't await `confirm` use `void` and an `eslint-disable` for `no-floating-promises`. The comment on each says `confirm` always settles with the viewer's answer and never rejects.
- Async assertions return the `expect(...).resolves` or `Promise.all` chain from the test instead of using `async`/`await`.

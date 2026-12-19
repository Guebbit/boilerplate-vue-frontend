---
source: tests/unit/ui/dialog.spec.ts
generated_at: 2026-12-19T06:47:05.455378+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog.spec.ts

## Purpose
Vitest unit tests for `useDialogStore` (from `src/ui/dialog.ts`), a Pinia store that holds a queue of confirmation questions, each answered by exactly one promise. The tests treat the store as the contract and don't mount any component. The Vuetify host that renders the dialog is only a thin wrapper.

## Key elements
- `beforeEach`: installs a fresh Pinia with `setActivePinia(createPinia())`, so every test starts with an empty store.
- `describe('useDialogStore')` covers these behaviors:
  - **Queueing:** `confirm({ message, color })` adds an entry to `store.queue` that keeps the given fields.
  - **Link passthrough:** an optional `link` (`{ to, label, note }`) is carried into the queue entry unchanged. An entry created without a link has no `link` property at all.
  - **Accept:** `answer(true)` makes the `confirm` promise resolve `true`.
  - **Decline or dismiss:** `answer(false)` makes it resolve `false`.
  - **Ordering:** questions are answered first-in, first-out, and each `answer` call settles only the oldest one. Until then, the later question stays in `queue`.
  - **`declineAll()`:** resolves every pending question `false` and empties the queue.
  - **Empty queue:** calling `answer(true)` with nothing pending doesn't throw.

## Relationships
It has no graph neighbors. Its only import from the codebase is `useDialogStore`, imported through the `@/ui/dialog.ts` alias.

## Notes
- Some tests call `void store.confirm(...)` with an `eslint-disable` for `no-floating-promises`. The stated reason is that `confirm` settles with the viewer's answer and never rejects.
- The tests that check resolved values return the assertion or promise chain, so Vitest waits for them.

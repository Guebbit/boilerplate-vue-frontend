---
source: tests/unit/ui/use-row-actions.spec.ts
generated_at: 2026-12-15T05:43:03.624715+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit spec for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). It checks the shared pipeline for list row writes: clear the alert, perform the write, toast, run a follow-up. Any failure lands in the list's alert and is never rethrown. The confirmed variant must write nothing when the user answers "no".

## Key elements
- `addMessageMock` (via `vi.hoisted`): replaces `useNotificationsStore().addMessage` from `@guebbit/vue-toolkit`, so toasts can be asserted. The rest of the toolkit is kept through `importOriginal`.
- `makeSink(calls)`: builds a fake alert with `report` and `clear` spies. Both push entries into a shared `calls` array so tests can assert step order.
- `beforeEach`: sets a fresh Pinia and resets `addMessageMock`.
- `describe('useRowActions — run')`:
  - Order is `clear`, write, toast, then follow-up.
  - A failed write is reported, `run` still resolves (asserted with `toBeUndefined`), and there is no toast and no follow-up.
  - A failed follow-up is reported after the write was already toasted.
- `describe('useRowActions — runConfirmed')`:
  - It calls `useDialogStore().confirm` with `{ message, color: 'error' }`.
  - It passes `link` through only when given, and omits the property otherwise.
  - On "no", it runs no action, no `clear`, and no toast.
  - On "yes", the full pipeline runs: `clear`, write, toast.
  - Two calls made before the first answer result in one confirm and one action.

## Relationships
- Imports `useRowActions` from the composable under test (`src/ui/composables/use-row-actions.ts`, imported via the `@/` alias).
- Imports `useDialogStore` and the `DialogRequest` type from the UI dialog module (`@/ui/dialog.ts`). Tests overwrite `confirm` on the store to simulate yes/no answers.
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit`.
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor, but this file never imports or references it directly. Any link comes from the code under test.

## Notes
- `vi.hoisted` is needed because `vi.mock` is hoisted above later top-level `const`s.
- The double-call test shows `runConfirmed` guards against concurrent invocations, so a second call made while the first is awaiting an answer is ignored.
- Errors are checked with `toHaveBeenCalledWith(new Error(...))`, which compares by error message.

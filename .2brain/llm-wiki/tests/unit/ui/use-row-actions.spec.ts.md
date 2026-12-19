---
source: tests/unit/ui/use-row-actions.spec.ts
generated_at: 2026-12-19T06:49:27.512224+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). The composable is the single pipeline for list row writes: clear the alert, run the write, toast, then follow up. Any failure is reported into the alert and never rethrown. The `runConfirmed` variant asks first and writes nothing on a "no".

## Key elements
- **`addMessageMock`**: created with `vi.hoisted`. It replaces `useNotificationsStore().addMessage` from `@guebbit/vue-toolkit`, and the rest of the toolkit stays real through `importOriginal`.
- **`makeSink(calls)`**: builds the alert sink, with `report` and `clear` spies. Each spy pushes a string onto a shared `calls` array, so tests can assert the exact order of steps.
- **`beforeEach`**: sets a fresh Pinia and resets `addMessageMock`.
- **`describe('run')`**:
  - The order is `clear`, `write`, `toast:<success>`, then the `afterwards` follow-up (for example `reload`).
  - A failed write is passed to `sink.report`. There is no toast and no follow-up, and `run` still resolves (asserted with `toBeUndefined`).
  - A failed follow-up is also reported, and the write's toast still happens first.
- **`describe('runConfirmed')`**:
  - It calls `useDialogStore().confirm` with `{ message, color: 'error' }`.
  - It adds `link` to the request only when one was given. Otherwise the property is absent.
  - On a "no", it runs no action, does not call `clear`, and shows no toast.
  - On a "yes", it runs the full pipeline: `clear`, `write`, `toast`.
  - Two calls made before the first answer produce one confirm and one action.

## Relationships
- Tests `useRowActions` from the composable at `src/ui/composables/use-row-actions.ts` (imported through the `@/ui/composables/use-row-actions.ts` alias).
- Overwrites `confirm` on the store returned by `useDialogStore()` and imports the `DialogRequest` type, both from the `@/ui/dialog.ts` module.
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit`.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not import or reference it.

## Notes
- `vi.hoisted` is needed because `vi.mock` is hoisted above later top-level `const`s.
- The dialog's `confirm` is replaced directly on the store instance in each test, instead of mocking the module.
- The double-call test pins down the guard against duplicate confirmation and duplicate writes while the first confirm is pending.

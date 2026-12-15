---
source: tests/unit/ui/use-row-actions.spec.ts
generated_at: 2026-12-14T12:48:06.796303+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). The composable is the single write pipeline for list rows: clear the alert, perform the write, toast, then follow up. Any failure goes to the alert and is never rethrown. The confirmed variant asks first and writes nothing on a "no".

## Key elements
- **`addMessageMock`**: created with `vi.hoisted` so the `vi.mock` factory can use it. It replaces `useNotificationsStore().addMessage` from `@guebbit/vue-toolkit`. The rest of the toolkit stays real through `importOriginal`.
- **`makeSink(calls)`**: builds a fake alert with `report` and `clear` spies. Each spy pushes a string onto `calls`, so tests can assert the exact order of steps.
- **`beforeEach`**: installs a fresh Pinia and resets `addMessageMock`.
- **`describe('run')`**:
  - The order is `clear`, `write`, `toast:Done`, `reload`.
  - A failed write is reported to the alert, and the `run` promise resolves without rethrowing. No toast and no `afterwards` call follow.
  - A failed `afterwards` is also reported, after the success toast has already fired.
- **`describe('runConfirmed')`**:
  - It calls `useDialogStore().confirm` with `{ message, color: 'error' }`.
  - It passes `link` through when given and omits the property when not.
  - On a "no", the action, the alert `clear` and the toast are all skipped.
  - On a "yes", the whole pipeline runs (`clear`, `write`, `toast:Deleted`).
  - Two calls made before the first answer result in one `confirm` and one `action`.

## Relationships
- Tests `useRowActions` from the composable module `use-row-actions.ts` (imported as `@/ui/composables/use-row-actions.ts`).
- Overrides `confirm` on `useDialogStore` and uses the `DialogRequest` type, both from the `@/ui/dialog.ts` module.
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit`.
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor. This file never imports or references it, so any link is indirect, through the code under test.

## Notes
- Each test stubs `confirm` by assigning directly to the Pinia store instance (`useDialogStore().confirm = ...`), not by mocking the module.
- The double-call test shows that `runConfirmed` ignores a second call while the first is still pending.

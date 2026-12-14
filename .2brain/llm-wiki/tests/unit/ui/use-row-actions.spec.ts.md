---
source: tests/unit/ui/use-row-actions.spec.ts
generated_at: 2026-12-14T09:31:37.144785+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). It covers the shared row-write pipeline used by lists: clear the alert, perform the write, toast on success, then run a follow-up. Any failure is reported to the list's alert and never rethrown. The confirmed variant asks first and writes nothing on a "no".

## Key elements
- **`addMessageMock`** (via `vi.hoisted`) — stands in for `useNotificationsStore().addMessage`. `@guebbit/vue-toolkit` is mocked with its real exports preserved, except `useNotificationsStore`.
- **`makeSink(calls)`** — builds a fake alert with `report` and `clear` spies. Each pushes into the shared `calls` array so tests can assert step order.
- **`beforeEach`** — installs a fresh Pinia and resets `addMessageMock`.
- **`describe('run')`**
  - Order is `clear` → `write` → `toast` → `reload`.
  - A failed write is reported, with no toast and no follow-up, and `run` still resolves (asserted with `toBeUndefined`).
  - A failed follow-up is reported after the success toast was already shown.
- **`describe('runConfirmed')`**
  - Calls `useDialogStore().confirm` with `{ message, color: 'error' }`.
  - Passes `link` through to the dialog when given, and omits the property when not.
  - On a "no", nothing runs: no action, no `clear`, no toast.
  - On a "yes", the full pipeline runs.
  - Two calls made before the first answer result in one confirm and one write.

## Relationships
- Tests the `useRowActions` composable, imported through the `@/ui/composables/use-row-actions.ts` alias.
- Overrides `confirm` on the real `useDialogStore` (imported via the `@/ui/dialog.ts` alias), and uses its `DialogRequest` type.
- Mocks the notifications store from `@guebbit/vue-toolkit`.
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor, but this file does not import or reference it directly.

## Notes
- `vi.hoisted` is needed because `vi.mock` is hoisted above later top-level `const`s.
- Tests replace `confirm` on the store instance with a spy rather than mocking the dialog module.
- The double-call test shows `runConfirmed` guards against re-entry while a confirmation is pending.

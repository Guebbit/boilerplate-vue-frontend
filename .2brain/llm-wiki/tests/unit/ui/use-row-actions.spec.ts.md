---
source: tests/unit/ui/use-row-actions.spec.ts
generated_at: 2026-12-19T04:49:55.407189+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). The composable runs every list row write through one pipeline: clear the alert, write, toast, then follow up. Failures are reported into the list's alert and never rethrown. The confirmed variant asks first and writes nothing on a "no".

## Key elements
- **`addMessageMock`** (created with `vi.hoisted`): replaces `useNotificationsStore().addMessage` from `@guebbit/vue-toolkit`. The rest of the toolkit is kept through `importOriginal`.
- **`makeSink(calls)`**: builds a fake alert with `report` and `clear` spies. Both push labels (`report:<error>`, `clear`) into a shared `calls` array so tests can assert step order.
- **`beforeEach`**: installs a fresh Pinia and resets `addMessageMock`.
- **`describe('useRowActions — run')`**:
  - Checks the order `clear → write → toast:<success> → reload`.
  - A failed write is reported, `run` still resolves (checked with `toBeUndefined`), and neither the toast nor `afterwards` runs.
  - A failed `afterwards` is reported after the success toast has already fired.
- **`describe('useRowActions — runConfirmed')`**:
  - The dialog store's `confirm` is called with `{ message, color: 'error' }`.
  - The optional `link` is passed through when given and omitted (no `link` property) otherwise.
  - On a "no", the action, the alert `clear` and the toast are all skipped.
  - On a "yes", the full pipeline runs (`clear`, `write`, `toast`).
  - Two calls made before the first answer produce one `confirm` and one `action`.

## Relationships
- Tests the `useRowActions` composable (`use-row-actions.ts`, imported through the `@/ui/composables/` alias).
- Uses `useDialogStore` and the `DialogRequest` type from the `@/ui/dialog.ts` alias. Tests overwrite the store's `confirm` with a spy or stub.
- Mocks `useNotificationsStore` from `@guebbit/vue-toolkit` to capture toasts.
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but this file doesn't import or reference it. Any link is indirect, through the composable under test.

## Notes
- `vi.hoisted` is required because `vi.mock` is hoisted above later top-level `const`s.
- The double-call test pins down re-entrancy protection: a second `runConfirmed` call while the first is awaiting an answer is ignored.
- Each test sets `useDialogStore().confirm` directly instead of mocking the dialog module.

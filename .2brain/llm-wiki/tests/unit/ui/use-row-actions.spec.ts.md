---
source: tests/unit/ui/use-row-actions.spec.ts
source_sha256: 4d186592a2641362b2aaecd594f46f6dc8c3cecf58dcf328c69e0f7415e816c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-25T00:03:14.389263+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). The composable runs every list row write through one pipeline: clear the alert, perform the write, toast, then follow up. A failure at any step goes into the list's alert and is never rethrown. `runConfirmed` adds a confirmation dialog and writes nothing on a "no".

## Key elements
- **`addMessageMock`** (via `vi.hoisted`): replaces `useNotificationsStore().addMessage` from `@guebbit/vue-toolkit`. The rest of the toolkit is kept through `importOriginal`.
- **`makeSink(calls)`**: builds a fake alert with `report` and `clear` spies. Both push entries (`report:<error>`, `clear`) into a shared `calls` array, so tests can assert the order of steps.
- **`beforeEach`**: installs a fresh Pinia and resets `addMessageMock`.
- **`run` tests**:
  - The order is `clear`, `write`, `toast:<success>`, `reload` (`afterwards`).
  - A failed write is reported and the call resolves with no value (`toBeUndefined`). It causes no toast and no `afterwards` call.
  - A failed `afterwards` is reported after the write has already been toasted.
- **`runConfirmed` tests**:
  - It calls `useDialogStore().confirm` with `{ message, color: 'error' }`.
  - It adds `link` to the request only when one was supplied.
  - On a "no", it skips the action, the alert `clear` and the toast.
  - On a "yes", the full pipeline runs, with no `afterwards` here: `clear`, `write`, `toast:Deleted`.
  - Two calls made before the first answer produce one `confirm` call and one `action` call.

## Relationships
- Imports `useRowActions` from the composable under test and `useDialogStore` and `DialogRequest` from the UI dialog module. The tests overwrite `confirm` on the dialog store directly.
- Mocks `@guebbit/vue-toolkit`'s notifications store.
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor, but this file never imports or references it. Any link would be indirect, through the composable under test.

## Notes
- `vi.hoisted` is needed because `vi.mock` is hoisted above later top-level `const` declarations.
- The double-call test shows that `runConfirmed` guards against re-entrancy while a confirmation is pending.
- Errors are asserted with `toHaveBeenCalledWith(new Error(...))`.

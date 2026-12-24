---
source: tests/unit/ui/use-row-actions.spec.ts
source_sha256: 4d186592a2641362b2aaecd594f46f6dc8c3cecf58dcf328c69e0f7415e816c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-24T23:34:08.962931+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-row-actions.spec.ts

## Purpose
Vitest unit tests for the `useRowActions` composable (`src/ui/composables/use-row-actions.ts`). The composable runs every list's row write through one pipeline: clear the alert, write, toast, follow up. Any failure lands in the list's alert and is never rethrown. The `runConfirmed` variant asks first and writes nothing on a "no".

## Key elements
- **`addMessageMock`** is created with `vi.hoisted`, so it exists when the `vi.mock` factory runs. The factory replaces `useNotificationsStore` from `@guebbit/vue-toolkit` with `{ addMessage: addMessageMock }` and keeps the rest of the real module.
- **`makeSink(calls)`** builds the list's alert as spies (`report`, `clear`). Both push entries into a shared `calls` array, so tests can assert the order of steps.
- **`beforeEach`** sets a fresh Pinia and resets `addMessageMock`.
- **`describe('useRowActions — run')`** covers three cases:
  - The order is clear, write, toast, then follow-up.
  - A failed write is reported to the sink. There is no toast and no follow-up, and `run` resolves without a value.
  - A failed follow-up is reported, after the write was already toasted.
- **`describe('useRowActions — runConfirmed')`** covers five cases:
  - The confirm dialog is called with `{ message, color: 'error' }`.
  - A `link` is passed through to the dialog when given. When it isn't given, the request has no `link` property.
  - A "no" runs nothing: no action, no `clear`, no toast.
  - A "yes" runs the full pipeline (clear, write, toast).
  - Two calls made before the first answer produce one confirm and one action.

## Relationships
- It tests `useRowActions` from the composable module, and uses `useDialogStore` and the `DialogRequest` type from the UI dialog module. Tests replace `useDialogStore().confirm` with spies. Neither module is a graph neighbor of this file.
- It mocks `useNotificationsStore` from `@guebbit/vue-toolkit`.
- It does not import `src/infrastructure/utils/logger.ts` directly. That file is a graph neighbor, but this spec has no visible interaction with it.

## Notes
- The mock must go through `vi.hoisted`, because `vi.mock` is hoisted above later top-level `const`s.
- The last test expects concurrent `runConfirmed` calls to be de-duplicated. This implies the composable has an in-flight guard, but the spec only checks the observable result: one confirm call and one action call.
- The `link` test uses an object with `to`, `label` and `note`.

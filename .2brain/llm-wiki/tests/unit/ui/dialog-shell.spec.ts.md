---
source: tests/unit/ui/dialog-shell.spec.ts
generated_at: 2026-12-14T09:26:51.027036+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-shell.spec.ts

## Purpose
Unit tests for `DialogShell.vue`, the `v-dialog` wrapper that every form dialog sits in. They pin the wiring rather than Vuetify's overlay behavior, so `v-dialog` is replaced by an inline stub.

## Key elements
- `vi.mock('@/ui/composables/use-fullscreen-dialog.ts', ...)`: forces `useFullscreenDialog` to return `ref(true)` (a phone). The binding is then visibly `true` instead of the jsdom default of `false`.
- `VDialogStub`: renders its slot inline and exposes `modelValue` and `fullscreen` as `data-open` / `data-fullscreen`. Other attributes fall through to the root element.
- `mountShell(modelValue)`: mounts `DialogShell` attached to `document.body`. It passes the attrs `max-width`, `data-test` and `role="alertdialog"`, and a default slot with `<h2 :id="params.titleId">`.
- `settle()`: awaits two `nextTick`s, enough for the return-focus watcher and its `nextTick` hand-back to run.
- Tests:
  - The `v-dialog`'s `aria-labelledby` equals the id of the slot heading.
  - Undeclared attributes (`data-test`, `max-width`, `role`) reach the `v-dialog`.
  - `fullscreen` is bound from `useFullscreenDialog`.
  - Closing the dialog returns focus to the element that opened it.

## Relationships
This file has no graph neighbors. It imports the component under test, `DialogShell.vue` (via the `@/ui/organisms/` alias), and mocks the `useFullscreenDialog` composable (via the `@/ui/composables/` alias). Neither is a listed dependency-graph neighbor.

## Notes
- The mount is attached to the document so focus can actually move. `afterEach` clears `document.body`, and each test unmounts its wrapper.
- The focus test opens the dialog, then calls `opener.blur()` to simulate Vuetify moving focus into the dialog. It then closes the dialog and asserts `document.activeElement` is the opener again.

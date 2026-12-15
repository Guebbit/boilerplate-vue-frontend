---
source: tests/unit/ui/dialog-shell.spec.ts
generated_at: 2026-12-14T12:43:02.690747+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-shell.spec.ts

## Purpose
Unit tests for `DialogShell.vue` (`src/ui/organisms/DialogShell.vue`), the `v-dialog` wrapper that every form dialog sits in. The tests pin the wiring rather than Vuetify's overlay behavior: the slot's heading id names the dialog, undeclared attributes reach the `v-dialog`, `fullscreen` comes from `useFullscreenDialog`, and closing returns focus to the opener.

## Key elements
- **`vi.mock` of `use-fullscreen-dialog.ts`**: `useFullscreenDialog` returns `ref(true)`. This makes the binding visibly `true`, because the jsdom default width would give `false`.
- **`VDialogStub`**: an inline stand-in for Vuetify's `v-dialog`. It declares the props `modelValue` and `fullscreen`, renders its slot inline, and exposes the two props as `data-open` and `data-fullscreen`. Everything else falls through as attributes.
- **`mountShell(modelValue)`**: mounts `DialogShell` with these settings:
  - attrs `max-width`, `data-test` and `role`
  - a default slot containing `<h2 :id="params.titleId">`
  - `VDialog` stubbed with `VDialogStub`
  - `attachTo: document.body`, so focus can move
- **`settle()`**: awaits two `nextTick`s so the return-focus watcher and its `nextTick` hand-back both run.
- **`afterEach`**: clears `document.body` with `replaceChildren()`.
- **Tests**:
  - The `aria-labelledby` on the dialog equals the `h2` id that the slot received.
  - `data-test`, `max-width` and `role` pass through to the `v-dialog`.
  - `data-fullscreen` is `"true"`.
  - After the dialog opens and then closes, `document.activeElement` is the original opener button.

## Relationships
- No dependency-graph neighbors are listed. The file imports `DialogShell.vue` (the component under test) and mocks the `use-fullscreen-dialog.ts` composable, but neither is recorded as a graph neighbor.

## Notes
- The focus test calls `opener.blur()` after opening. This stands in for Vuetify moving focus into the dialog, which the stub does not do.
- Each test unmounts its wrapper, and `afterEach` also empties the body, because the wrappers are attached to the document.

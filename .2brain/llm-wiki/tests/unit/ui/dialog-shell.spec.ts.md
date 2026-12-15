---
source: tests/unit/ui/dialog-shell.spec.ts
source_sha256: b4eb2af4b39374371442cb7247df1a7d28c5cfc506ca26e66d0eaad19ca96a5a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:40:59.769358+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-shell.spec.ts

## Purpose
Unit tests for `DialogShell.vue` (`src/ui/organisms/DialogShell.vue`), the `v-dialog` wrapper that every form dialog sits in. The tests pin the wiring, not Vuetify's overlay behavior: the slot's heading id names the dialog, undeclared attributes reach the `v-dialog`, `fullscreen` comes from `useFullscreenDialog`, and closing returns focus to the opener.

## Key elements
- **`vi.mock('@/ui/composables/use-fullscreen-dialog.ts')`**: replaces `useFullscreenDialog` with `ref(true)`, simulating a phone. The binding is then visibly `true` rather than jsdom's default-width `false`.
- **`VDialogStub`**: an inline stand-in for Vuetify's `v-dialog`. It declares `modelValue` and `fullscreen` props and renders them as `data-open` and `data-fullscreen` on a `data-stub="v-dialog"` div around the default slot. Other attributes fall through to that div.
- **`mountShell(modelValue)`**: mounts `DialogShell` with these inputs:
  - attrs `max-width`, `data-test` and `role`;
  - a default slot containing `<h2 :id="params.titleId">`;
  - the `VDialog` stub;
  - `attachTo: document.body`, so focus can move.
- **`settle()`**: awaits two `nextTick`s, so the return-focus watcher and its own `nextTick` hand-back both run.
- **Tests** (in `describe('DialogShell')`):
  - The `aria-labelledby` on the dialog equals the heading's id, and that id is truthy.
  - `data-test`, `max-width` and `role` reach the stub.
  - `data-fullscreen` is `"true"`.
  - Focus returns to the opener after the dialog is opened and then closed.

## Relationships
No dependency-graph neighbors. The file imports `DialogShell` as the unit under test and mocks the `use-fullscreen-dialog` composable. Both are referenced by path only.

## Notes
- The focus test focuses an opener button, opens the dialog, then calls `opener.blur()` to stand in for Vuetify moving focus into the dialog. It closes the dialog and expects `document.activeElement` to be the opener.
- Wrappers are attached to `document.body`, unmounted at the end of each test, and `afterEach` also clears the body with `replaceChildren()`.

---
source: tests/unit/ui/dialog-shell.spec.ts
source_sha256: b4eb2af4b39374371442cb7247df1a7d28c5cfc506ca26e66d0eaad19ca96a5a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:46:56.556964+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/dialog-shell.spec.ts

## Purpose
Vitest unit spec for `DialogShell.vue` (`src/ui/organisms/DialogShell.vue`), the `v-dialog` wrapper that every form dialog sits in. It pins the shell's wiring: heading id naming the dialog, attribute passthrough, fullscreen binding, and focus return on close. Vuetify's overlay is deliberately not under test.

## Key elements
- **`useFullscreenDialog` mock** — `vi.mock` of `src/ui/composables/use-fullscreen-dialog.ts` (imported via the `@/` alias) returning `ref(true)`, so the fullscreen binding is visibly `true` rather than jsdom's default `false`.
- **`VDialogStub`** — inline stand-in for `v-dialog`. It declares `modelValue` and `fullscreen` props and renders its slot inline. It exposes them as `data-open` and `data-fullscreen`. Other attributes fall through to the root element.
- **`mountShell(modelValue)`** — mounts `DialogShell` attached to `document.body`. It passes attrs `max-width`, `data-test` and `role`. The default slot is an `<h2 :id="params.titleId">`. `VDialog` is stubbed.
- **`settle()`** — awaits two `nextTick`s, enough for the return-focus watcher and its `nextTick` hand-back to run.
- **Tests:**
  - The dialog's `aria-labelledby` equals the id the slot's heading received via `titleId`.
  - Undeclared attrs (`data-test`, `max-width`, `role`) reach the `v-dialog`.
  - `fullscreen` is bound from `useFullscreenDialog`.
  - After the dialog opens and then closes, focus returns to the opener button.

## Relationships
No dependency-graph neighbors are recorded for this file.

## Notes
- `afterEach` clears `document.body`. Each test unmounts its wrapper explicitly.
- In the focus test, `opener.blur()` simulates Vuetify moving focus into the dialog. The spec doesn't use real Vuetify focus handling.
- Mounting uses `attachTo: document.body` so focus can actually move.

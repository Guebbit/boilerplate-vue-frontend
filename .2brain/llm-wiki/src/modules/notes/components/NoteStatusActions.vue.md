---
source: src/modules/notes/components/NoteStatusActions.vue
source_sha256: ffa889c8f0e2740bfb97142577222464d34e2ef245650f32f02776c6bf6fead9
context_sha256: 7441df86065e4a426820addedd6151a86f861bdc7c6918911bb3127a52c43ac3
generated_at: 2026-12-14T10:51:24.237941+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/components/NoteStatusActions.vue

## Purpose
A presentational Vue component that renders one button per lifecycle event the server reports as open for the currently shown note. It makes no decisions about which transitions are allowed. It is deliberately a separate component from the detail screen so the provide/inject mechanism crosses a real component boundary.

## Key elements
- `useProvidedNote()` (from `src/modules/notes/provided.ts`): injects `note`, `changeStatus` and `busy`.
- `EVENTS`: the fixed button order, `['publish', 'archive', 'unarchive']`, typed as `NoteEvent` (from `src/modules/notes/store.ts`).
- `openEvents` (computed): `EVENTS` filtered by `note.value?.actions[event]`. It is empty while the note is not loaded.
- Template: a flex-wrapped `div` (`data-test="note-status-actions"`) containing a `v-btn` for each open event.
  - Each button has `data-test="note-move-<event>"`.
  - Clicking calls `changeStatus(event)`.
  - The label is the i18n key `note-status-actions.event-<event>`, via `useI18n`.
  - `busy === event` shows the loading state. Any other defined `busy` value disables the button.

## Relationships
- `src/modules/notes/provided.ts`: supplies the injected note, the `changeStatus` mutation and the `busy` state.
- `src/modules/notes/store.ts`: defines the `NoteEvent` type used for `EVENTS`.
- `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NoteTarget.vue`: neighbors in the dependency graph. The screens providing the note are presumably the ones that render this component, but the file does not name them.
- `src/modules/notes/tests/note-status-actions.spec.ts`: tests for this component. It likely uses the `data-test` hooks.
- `src/modules/notes/index.ts`: module entry that is a graph neighbor. This file does not show how it is wired in.

## Notes
- The server's `note.actions` is the only source of which buttons appear. `EVENTS` only fixes their order.
- While one event is in flight (`busy`), the other buttons are disabled, so only one status change can be applied at a time.
- The module header says to delete the component if no control hangs off a server-listed set.

---
source: src/modules/notes/components/NoteStatusActions.vue
source_sha256: ffa889c8f0e2740bfb97142577222464d34e2ef245650f32f02776c6bf6fead9
context_sha256: 7441df86065e4a426820addedd6151a86f861bdc7c6918911bb3127a52c43ac3
generated_at: 2026-12-14T08:19:54.629733+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/components/NoteStatusActions.vue

## Purpose
A presentational Vue component that renders one button per lifecycle event the server has flagged as open on the current note (`note.actions`). It makes no decisions about which actions are allowed. It is a separate component from the detail screen so that the provide/inject value visibly crosses a component boundary.

## Key elements
- `useProvidedNote()` (from `src/modules/notes/provided.ts`): supplies `note`, `changeStatus` and `busy`.
- `EVENTS`: the fixed list `['publish', 'archive', 'unarchive']` (type `NoteEvent` from `src/modules/notes/store.ts`). It sets the button order only.
- `openEvents` (computed): filters `EVENTS` to those where `note.value?.actions[event]` is truthy. It is empty while the note is loading.
- Template: a `div[data-test="note-status-actions"]` holding a `v-btn` for each open event.
  - Each button has `data-test="note-move-<event>"`.
  - Clicking it calls `changeStatus(event)`.
  - The label comes from the i18n key `note-status-actions.event-<event>`.
  - The button shows `loading` while `busy === event`.
  - It is `disabled` while a different event is busy.

## Relationships
- `src/modules/notes/provided.ts`: provides the `useProvidedNote` injection that this component reads.
- `src/modules/notes/store.ts`: defines the `NoteEvent` type and the note shape, including `actions`.
- `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NoteTarget.vue`: neighbouring screens in the graph. The component takes everything through injection rather than props, so it is used inside a screen that provides the note.
- `src/modules/notes/tests/note-status-actions.spec.ts`: tests this component, presumably through the `data-test` hooks above.
- `src/modules/notes/index.ts`: the module entry, listed as a neighbour.

## Notes
- The server's `actions` map is the source of truth. Adding a new event means updating both `EVENTS` and the translation keys.
- The module docblock says to delete the component if no control hangs off a server-listed set.

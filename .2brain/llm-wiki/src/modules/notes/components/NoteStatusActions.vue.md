---
source: src/modules/notes/components/NoteStatusActions.vue
source_sha256: 157632420ea6aa9f291b4972cc4b0c62360e194ee0836751405a572e6d07b590
context_sha256: 7441df86065e4a426820addedd6151a86f861bdc7c6918911bb3127a52c43ac3
generated_at: 2026-12-29T06:05:25.958197+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/components/NoteStatusActions.vue

## Purpose
A small presentational component that renders one button per lifecycle event (publish, archive, unarchive) that the server has marked as open in `note.actions`. It makes no decisions about which transitions are allowed. It is deliberately a separate component from the detail screen so the provide/inject mechanism crosses a real boundary.

## Key elements
- **`useProvidedNote()`**: injects `note`, `changeStatus`, `busy`, `unsaved` and `locked` from the screen that provides them.
- **`EVENTS`**: the fixed list `['publish', 'archive', 'unarchive']`. It sets button order only and does not say which events are allowed.
- **`openEvents`** (computed): `EVENTS` filtered by `note.value?.actions[event]`. It is empty while the note is loading.
- **`savesFirst(event)`**: true only for `publish` when `unsaved` is truthy. In that case the click also saves the screen's text first.
- **Template**: a `v-btn` per open event with `data-test="note-move-<event>"`. The wrapper has `data-test="note-status-actions"`. Clicking calls `changeStatus(event)`.

## Relationships
- **`../provided.ts`**: the source of `useProvidedNote()`. This component is the injecting half of the pair.
- **`../store.ts`**: supplies the `NoteEvent` type.
- **`views/NoteEdit.vue`, `views/NoteTarget.vue`**: the screens that use this component. They are the likely providers of the injected note state.
- **`tests/note-status-actions.spec.ts`**: the component's test spec.
- **`index.ts`**: the module entry in the same module.

## Notes
- A button shows `loading` when `busy === event`. It is disabled while a different event is in progress (`busy` set and not equal to `event`).
- The Publish button is also disabled when it would save first and `locked` is true.
- The label is `note-status-actions.save-and-publish` when `savesFirst` is true. Otherwise it is `note-status-actions.event-<event>`, an i18n key.
- `unsaved` is accessed with optional chaining (`unsaved?.value`), so the provider may omit it.

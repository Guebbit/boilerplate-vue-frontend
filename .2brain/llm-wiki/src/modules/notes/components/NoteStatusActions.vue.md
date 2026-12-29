---
source: src/modules/notes/components/NoteStatusActions.vue
source_sha256: 157632420ea6aa9f291b4972cc4b0c62360e194ee0836751405a572e6d07b590
context_sha256: 7441df86065e4a426820addedd6151a86f861bdc7c6918911bb3127a52c43ac3
generated_at: 2026-12-29T05:10:46.270447+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/components/NoteStatusActions.vue

## Purpose
Renders one button per note lifecycle event (`publish`, `archive`, `unarchive`) that the server has flagged as open in `note.actions`. It makes no decisions itself. It is deliberately a separate component from the detail screen, so the provide/inject value crosses a real component boundary.

## Key elements
- **`useProvidedNote()`**: injects `note`, `changeStatus`, `busy`, `unsaved` and `locked` from the screen that provides them.
- **`EVENTS`**: the fixed list of `NoteEvent` values, `['publish', 'archive', 'unarchive']`. It sets button order only. It does not decide which buttons show.
- **`openEvents`** (computed): `EVENTS` filtered to those where `note.value?.actions[event]` is truthy. It is empty while the note is loading.
- **`savesFirst(event)`**: true only for `publish` when `unsaved` is set. Publish is the one move that puts text online, so the screen's words are saved before the note moves.
- **Template**: a `v-btn` per open event, with `data-test="note-move-<event>"` and a wrapper with `data-test="note-status-actions"`. Clicking calls `changeStatus(event)`.
  - The button shows `loading` while `busy === event`.
  - It is disabled while a different event is busy. It is also disabled when `savesFirst(event) && locked`.
  - The label is `note-status-actions.save-and-publish` when saving first. Otherwise it is `note-status-actions.event-<event>`.

## Relationships
- **`../provided.ts`**: supplies `useProvidedNote`, the injecting half of the provide/inject pair.
- **`../store.ts`**: supplies the `NoteEvent` type.
- **`views/NoteEdit.vue`, `views/NoteTarget.vue`**: neighbors in the graph. They are not imported here, so the dependency link is presumably the reverse, with the screens hosting this component and providing the note context it injects. That direction isn't visible in this file.
- **`tests/note-status-actions.spec.ts`**: tests this component.
- **`index.ts`**: module entry, a graph neighbor. The file doesn't show how they relate.

## Notes
- The server's `note.actions` is the only source of which events are available. `EVENTS` must not be treated as an availability list.
- `unsaved` is read with optional chaining (`unsaved?.value`), so it may be absent from the provided context. `busy` is compared against `undefined`, so it may be undefined when nothing is in flight.
- The module doc comment says to delete the component if no control hangs off a server-listed set.

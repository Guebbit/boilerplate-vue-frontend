---
source: src/modules/notes/provided.ts
source_sha256: 10279a52b58934ee7669f98a629f8ff49239d223f1bd0122632e694c8045ca70
context_sha256: c4a3c482e8f5b75fe6e05e68b11557bbffd2af24112fbb1e7cc19dc093871ba1
generated_at: 2026-12-29T06:05:40.797023+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/provided.ts

## Purpose
Defines a typed provide/inject pair that lets a notes screen hand its current note, and one allowed mutation, down to descendant components. The `Symbol` `InjectionKey` carries the value's type, so a rename is a compile error on both sides. The module header says to delete the file if no descendant needs what its screen holds.

## Key elements
- `ProvidedNote` (interface): the value that travels down the tree.
  - `note: Ref<Note | undefined>`: the note the screen shows. It is `undefined` while loading. Descendants should treat it as read-only.
  - `changeStatus(event: NoteEvent)`: asks the provider to apply a lifecycle event. It returns `Promise<unknown> | undefined`. A press made while another event is running answers nothing, so it returns `undefined`.
  - `busy`: a readonly ref holding the event being applied, or `undefined` when none.
  - `unsaved?`: an optional readonly boolean ref. It is set where the screen holds unsaved words, so Publish saves them first.
  - `locked?`: an optional readonly boolean ref. It is set where saving first is not possible now, so the screen's Save is locked.
- `providedNoteKey`: the `InjectionKey<ProvidedNote>`, created as `Symbol('note:provided')`.
- `provideNote(provided)`: calls Vue's `provide` with the key for the calling component's descendants.
- `useProvidedNote()`: calls `inject` with the key and returns the value. It throws an `Error` if no `provideNote()` ancestor exists.

## Relationships
- Imports the `NoteEvent` type from `./store.ts` and the `Note` type from `@types`.
- Used by `views/NoteEdit.vue` and `views/NoteTarget.vue`, which sit in the graph as neighbors of this file. The file's comments describe the provider as the component that owns the request, toasts and reports failures. The neighbor files themselves aren't shown here.
- `components/NoteStatusActions.vue` is a neighbor and fits the descendant role.
- `tests/provided.spec.ts` and `tests/note-status-actions.spec.ts` are the related specs.

## Notes
- Mutations go through `changeStatus`, not through `note`. The component that owns the request is also the one that toasts and reports failure.
- Calling `useProvidedNote()` outside a provider subtree throws. The code treats this as a wiring mistake.

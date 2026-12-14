---
source: src/modules/notes/provided.ts
generated_at: 2026-12-14T08:20:58.171217+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/provided.ts

## Purpose
Defines a typed provide/inject pair that lets a notes screen hand its current note, plus one allowed mutation, down to descendant components. It uses a `Symbol`-based `InjectionKey`, so the value's type travels with the key and a rename is a compile error on both the providing and injecting sides.

## Key elements
- `ProvidedNote` (interface): the shape that is provided.
  - `note: Ref<Note | undefined>`: the screen's note, `undefined` while loading. Descendants should treat it as read-only.
  - `changeStatus(event: NoteEvent)`: asks the provider to apply a lifecycle event. It returns `Promise<unknown> | undefined`. The doc comment says a press made while another event is running answers nothing.
  - `busy: Readonly<Ref<NoteEvent | undefined>>`: the event currently being applied, or `undefined`.
- `providedNoteKey`: the `InjectionKey<ProvidedNote>`, created as `Symbol('note:provided')`.
- `provideNote(provided)`: calls Vue's `provide` so every descendant of the calling component receives the pair.
- `useProvidedNote()`: calls `inject` and returns the pair. It throws an `Error` if no `provideNote()` ancestor exists.

## Relationships
- `src/modules/notes/store.ts`: the file imports the `NoteEvent` type from `./store.ts` for `changeStatus` and `busy`. This is a type-only import.
- `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NoteTarget.vue`: neighbors that likely act as the providers or consumers at the screen level. The file itself doesn't name them.
- `src/modules/notes/components/NoteStatusActions.vue`: a neighbor that likely consumes the pair to trigger status changes.
- `src/modules/notes/tests/provided.spec.ts` and `src/modules/notes/tests/note-status-actions.spec.ts`: tests for this module and for the status-actions component.

## Notes
- The provider component owns the request. Per the doc comments, it is also the one that toasts and reports failures, so descendants call `changeStatus` rather than mutating the note.
- A missing ancestor is treated as a wiring mistake and fails loudly instead of returning `undefined`.
- The file header says it can be deleted if no descendant needs what its screen holds.

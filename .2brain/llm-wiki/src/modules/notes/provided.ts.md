---
source: src/modules/notes/provided.ts
source_sha256: 10279a52b58934ee7669f98a629f8ff49239d223f1bd0122632e694c8045ca70
context_sha256: c4a3c482e8f5b75fe6e05e68b11557bbffd2af24112fbb1e7cc19dc093871ba1
generated_at: 2026-12-29T05:11:01.510270+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/provided.ts

## Purpose
Defines a typed provide/inject pair that lets a notes screen hand its current note, and one allowed mutation, down to its descendant components. The `InjectionKey` carries the value's type, so a rename is a compile error on both the provider and the consumer side. The file's own header says to delete it if no descendant needs what its screen holds.

## Key elements
- **`ProvidedNote`** (interface): the value that travels down the tree.
  - `note: Ref<Note | undefined>`: the note shown, `undefined` while loading. Descendants should treat it as read-only.
  - `changeStatus(event: NoteEvent)`: asks the provider to apply a lifecycle event. It returns `Promise<unknown> | undefined`. Per its doc comment, a press made while another event runs answers nothing.
  - `busy: Readonly<Ref<NoteEvent | undefined>>`: the event being applied, or `undefined` when none.
  - `unsaved?: Readonly<Ref<boolean>>` (optional): set where the screen holds unsaved words. Publish then saves them first.
  - `locked?: Readonly<Ref<boolean>>` (optional): set where saving first is not possible now. The screen's Save is locked.
- **`providedNoteKey`**: the `Symbol('note:provided')` `InjectionKey<ProvidedNote>`.
- **`provideNote(provided)`**: calls Vue's `provide` with the key for all descendants of the calling component.
- **`useProvidedNote()`**: injects the value and returns it. It throws an `Error` if no `provideNote()` ancestor exists.

## Relationships
- Imports the `NoteEvent` type from `src/modules/notes/store.ts`. It uses this for `changeStatus` and `busy`.
- `NoteEdit.vue` and `NoteTarget.vue` are the screen views. They sit in the same graph neighborhood and are the likely providers. The file content does not show which one calls `provideNote`.
- `NoteStatusActions.vue` is a descendant component that consumes the pair, presumably through `useProvidedNote()`.
- `tests/provided.spec.ts` tests this file. `tests/note-status-actions.spec.ts` tests the status actions component, which depends on it.

## Notes
- The component that owns the request (the provider) is also the one that toasts and reports failures. Descendants only call `changeStatus`.
- A missing provider is treated as a wiring mistake and throws. It does not return a fallback value.

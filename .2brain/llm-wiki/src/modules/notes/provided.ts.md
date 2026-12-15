---
source: src/modules/notes/provided.ts
source_sha256: 7fffa76e0e0a04196f0605f1d752f53cd7d11dcf00ef90700f3047e6b3ff29e0
context_sha256: c4a3c482e8f5b75fe6e05e68b11557bbffd2af24112fbb1e7cc19dc093871ba1
generated_at: 2026-12-15T05:21:44.672657+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/provided.ts

## Purpose
Defines a typed provide/inject pair that hands the current note, and one allowed mutation, down a notes screen's component tree. It uses a `Symbol`-based `InjectionKey`, so the value's type is carried by the key and a rename is a compile error on both the provider and consumer side. The file's own header says to delete it if no descendant needs what its screen holds.

## Key elements
- **`ProvidedNote`** (interface): the shape handed down.
  - `note`: `Ref<Note | undefined>`. It is `undefined` while the note loads.
  - `changeStatus(event: NoteEvent)`: asks the provider to apply a lifecycle event. It returns `Promise<unknown> | undefined`. A press made while another event is running answers nothing.
  - `busy`: a readonly `Ref<NoteEvent | undefined>` holding the event being applied, or `undefined` when none.
- **`providedNoteKey`**: the `InjectionKey<ProvidedNote>`, created with `Symbol('note:provided')`.
- **`provideNote(provided)`**: calls Vue's `provide` with the key. Descendants of the calling component receive it.
- **`useProvidedNote()`**: calls `inject` with the key and returns the pair. It throws an `Error` if no `provideNote()` ancestor exists, which signals a wiring mistake.

## Relationships
- Imports the `NoteEvent` type from `src/modules/notes/store.ts`. This is the event type used by `changeStatus` and `busy`.
- The neighbors are in two groups. `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NoteTarget.vue` are the screens. `src/modules/notes/components/NoteStatusActions.vue` is a descendant component. By the file's design, the screens provide the pair and descendants consume it. I can't confirm from this file which calls which.
- `src/modules/notes/tests/provided.spec.ts` and `src/modules/notes/tests/note-status-actions.spec.ts` are the related tests.

## Notes
- The note is read-only to descendants. Changes go through `changeStatus`, so the component that owns the request also handles the toast and failure reporting.
- Calling `useProvidedNote()` outside a provider's subtree throws instead of returning `undefined`.

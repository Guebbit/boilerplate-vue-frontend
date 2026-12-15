---
source: src/modules/notes/provided.ts
source_sha256: 7fffa76e0e0a04196f0605f1d752f53cd7d11dcf00ef90700f3047e6b3ff29e0
context_sha256: c4a3c482e8f5b75fe6e05e68b11557bbffd2af24112fbb1e7cc19dc093871ba1
generated_at: 2026-12-14T10:52:24.401057+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/provided.ts

## Purpose
Defines a typed provide/inject pair that hands the note a screen is showing, plus one permitted mutation, down to that screen's descendant components. It uses a `Symbol`-based `InjectionKey`, so the value's type is checked on both the provider and the consumer side, and a rename is a compile error.

## Key elements
- `ProvidedNote` (interface): the shape that travels down the tree.
  - `note: Ref<Note | undefined>` is the note on screen, `undefined` while it loads. Descendants treat it as read-only.
  - `changeStatus(event: NoteEvent)` asks the provider to apply a lifecycle event. It returns `Promise<unknown> | undefined`; a press made while another event is running answers nothing.
  - `busy: Readonly<Ref<NoteEvent | undefined>>` is the event currently being applied, or `undefined` when none.
- `providedNoteKey`: the `InjectionKey<ProvidedNote>`, created with `Symbol('note:provided')`.
- `provideNote(provided)`: calls Vue's `provide` so every descendant of the calling component receives the pair.
- `useProvidedNote()`: injects the pair. It throws an `Error` if no `provideNote()` ancestor exists, which signals a wiring mistake.

## Relationships
- Imports the `NoteEvent` type from `src/modules/notes/store.ts`, which defines the lifecycle events that `changeStatus` and `busy` use.
- Imports `Note` from `@types`.
- The neighbor files are the likely provider and consumer sides: `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NoteTarget.vue` are screens, and `src/modules/notes/components/NoteStatusActions.vue` is a descendant component. I can't confirm from this file which one calls `provideNote` and which calls `useProvidedNote`.
- `src/modules/notes/tests/provided.spec.ts` and `src/modules/notes/tests/note-status-actions.spec.ts` are the related specs.

## Notes
- The provider component owns the request, so it is also the one that toasts and reports a failure. Descendants only ask for a change; they don't perform it.
- `changeStatus` can return `undefined` instead of a promise, so callers must not assume they can always `await` a real promise.
- The file header marks it as deletable if no descendant needs what its screen holds. It also points to `docs/understand/modules.md#the-module-template`.

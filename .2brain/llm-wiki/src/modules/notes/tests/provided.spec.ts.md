---
source: src/modules/notes/tests/provided.spec.ts
source_sha256: 38c904d2d8ebb641f165280987cfbab6d90421dbdddf92a12e3fab68f44c8746
context_sha256: fdf15d0b180502b8b3c66880c4ab320d7337117de79e885909c45b26306ae97c
generated_at: 2026-12-14T08:24:01.561070+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/provided.spec.ts

## Purpose
Unit tests for `src/modules/notes/provided.ts`, the typed provide/inject pair for sharing a note with descendants. The tests mount a real parent/child component pair, because `provide`/`inject` only resolve inside a component instance. What they check is that a descendant receives the same ref and the same mutation the provider holds.

## Key elements
- `childContext`: a module-level variable. The `Child` component sets it during `setup()` to whatever `useProvidedNote()` returns, and tests read it afterwards. It is module-level because the lint forbids defining components in a nested scope.
- `Child`: the descendant component. It calls `useProvidedNote()` and renders the note's title, or `'none'` if there is no note.
- `mountPair(provided)`: mounts a `Parent` that calls `provideNote(provided)` and renders `Child` inside it.
- `AN_NOTE`: a fixture note (`id: 'a'`, `title: 'Hello'`) built with `aNote`.
- `describe('provideNote')`: three tests.
  - The descendant gets the identical `note` ref and `changeStatus` function (checked with `toBe`).
  - Changing the provider's ref (after `nextTick`) is visible through the descendant's context, and the rendered text starts as `'Hello'`.
  - Calling `changeStatus('publish')` from the descendant invokes the provider's mock.
- `describe('useProvidedNote')`: with no `provideNote()` ancestor it throws `useProvidedNote() needs a provideNote() ancestor` instead of returning `undefined`. The test first expects Vue's "injection not found" warning.
- `describe('providedNoteKey')`: checks that the key is a `symbol` whose description contains `note:provided`, so no string can collide with it.

## Relationships
- `src/modules/notes/provided.ts`: the module under test. It supplies `provideNote`, `useProvidedNote`, `providedNoteKey` and the `ProvidedNote` type.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`, which builds the `AN_NOTE` fixture.
- `tests/support/unit/expect-warning.ts`: supplies `expectWarning`, which declares the expected Vue warning in the missing-provider test.

## Notes
- The `ProvidedNote` shape used in the tests has `note` (a ref to `Note | undefined`), `changeStatus` and `busy` (a ref).
- Because `childContext` is shared across tests, it reflects only the most recent mount.
- The missing-provider test matches the warning text `injection "Symbol(note:provided)" not found`. It therefore depends on the key's description, which the key test also checks.

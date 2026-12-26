---
source: src/modules/notes/tests/provided.spec.ts
source_sha256: 1bb869e646d7f9a62f5b8fb57d701200f7f50b3472c5cad5fb1e428536682475
context_sha256: fdf15d0b180502b8b3c66880c4ab320d7337117de79e885909c45b26306ae97c
generated_at: 2026-12-24T23:41:02.609995+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/provided.spec.ts

## Purpose
Unit tests for `src/modules/notes/provided.ts`, the typed provide/inject pair for a note. The tests mount a real parent/child component tree, because `provide`/`inject` only work inside a component instance. They check that a descendant gets the same ref and the same mutation the provider holds.

## Key elements
- `childContext`: a module-level variable. The `Child` component writes to it during `setup()`, so tests can inspect what the descendant received. It is module-level because the lint forbids defining render functions in a nested scope.
- `Child`: a component that calls `useProvidedNote()` and renders the note's title, or `'none'` if there is no note.
- `mountPair(provided)`: builds a `Parent` that calls `provideNote(provided)` and renders `Child` inside a `div`, then mounts it.
- `AN_NOTE`: a fixture note (`id: 'a'`, `title: 'Hello'`) built with `aNote`.
- Tests:
  - `provideNote`
    - The descendant receives the identical `note` ref and `changeStatus` function (checked with `toBe`).
    - Reassigning the provider's `note.value` shows up in the descendant after `nextTick`.
  - `useProvidedNote`
    - Mounting `Child` with no provider ancestor throws `useProvidedNote() needs a provideNote() ancestor`, instead of returning `undefined`.
  - `providedNoteKey`
    - It is a `symbol`, and its string form contains `note:provided`.

## Relationships
- `src/modules/notes/provided.ts`: the module under test. The tests import `provideNote`, `providedNoteKey`, `useProvidedNote` and the `ProvidedNote` type from it.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`, which builds the `AN_NOTE` fixture.
- `tests/support/unit/expect-warning.ts`: supplies `expectWarning`. The missing-provider test uses it to expect Vue's `injection "Symbol(note:provided)" not found` warning, which fires before the throw.

## Notes
- The `Note` type comes from `@types`.
- `busy` is passed as `ref()` and `changeStatus` as a `vi.fn()` mock. The tests never call `changeStatus` or read `busy`.
- The key is a `Symbol` so there is no magic string to spell identically in two files.

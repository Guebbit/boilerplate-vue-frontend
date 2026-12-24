---
source: src/modules/notes/tests/provided.spec.ts
source_sha256: 1bb869e646d7f9a62f5b8fb57d701200f7f50b3472c5cad5fb1e428536682475
context_sha256: fdf15d0b180502b8b3c66880c4ab320d7337117de79e885909c45b26306ae97c
generated_at: 2026-12-24T23:21:09.367096+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/provided.spec.ts

## Purpose
Unit tests for `src/modules/notes/provided.ts`, the typed provide/inject pair for sharing a note with descendant components. The tests mount a real parent/child component tree, because `provide`/`inject` only work inside a component instance. The point is to check that a descendant receives the same ref and the same mutation the provider holds.

## Key elements
- `childContext`: a module-level variable. The `Child` component's `setup` writes the result of `useProvidedNote()` into it, and the tests read it afterwards. It is module-level because the lint forbids render functions in nested scopes.
- `Child`: the descendant component. It calls `useProvidedNote()` and renders the note's title, or `'none'` if there is no note.
- `mountPair(provided)`: mounts a `Parent` that calls `provideNote(provided)` and renders `Child` inside a `div`.
- `AN_NOTE`: a fixture note (`id: 'a'`, `title: 'Hello'`) built with `aNote`.
- Test groups:
  - `provideNote`:
    - The descendant gets the identical `note` ref and `changeStatus` function, checked by reference with `toBe`.
    - Changing the provider's ref (`note.value = {...}`) shows up in the child's `note.value` and updates the rendered text after `nextTick`.
  - `useProvidedNote`: mounting `Child` with no provider throws `useProvidedNote() needs a provideNote() ancestor`, instead of returning `undefined`.
  - `providedNoteKey`: it is a `symbol` and its description contains `note:provided`. A symbol is used so that no string can collide with it.

## Relationships
- `src/modules/notes/provided.ts`: the module under test. It supplies `provideNote`, `useProvidedNote`, `providedNoteKey` and the `ProvidedNote` type.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`, used to build the sample note.
- `tests/support/unit/expect-warning.ts`: supplies `expectWarning`, used in the missing-provider test to expect Vue's `injection "Symbol(note:provided)" not found` warning.
- It also uses the `Note` type from `@types`, plus `vitest`, `vue` and `@vue/test-utils`.

## Notes
- The missing-provider test calls `expectWarning` first. Vue emits the "injection not found" warning before the throw, so the test declares it as expected.
- `childContext` is shared state across tests and is overwritten on each mount, so each test reads the value from its own mount.

---
source: src/modules/notes/tests/provided.spec.ts
source_sha256: 38c904d2d8ebb641f165280987cfbab6d90421dbdddf92a12e3fab68f44c8746
context_sha256: fdf15d0b180502b8b3c66880c4ab320d7337117de79e885909c45b26306ae97c
generated_at: 2026-12-14T10:55:53.660432+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/provided.spec.ts

## Purpose
Vitest spec for `src/modules/notes/provided.ts`, the typed provide/inject pair for a note. It mounts a real parent/child component tree, because `provide`/`inject` only resolve inside a component instance. The test is about whether a descendant receives the same ref and the same mutation the provider holds.

## Key elements
- `childContext`: module-level variable. The `Child` component writes it during `setup()` so tests can inspect what the descendant injected. It is module-level because the lint forbids render functions in nested scopes.
- `Child`: component that calls `useProvidedNote()` and renders the note title, or `'none'` if there is no note.
- `mountPair(provided)`: mounts a `Parent` that calls `provideNote(provided)` and renders `Child` inside it.
- `AN_NOTE`: fixture note (`id: 'a'`, `title: 'Hello'`) built with `aNote`.
- `describe('provideNote')` has three tests:
  - The descendant gets the identical `note` ref and `changeStatus` function (checked with `toBe`).
  - Changing the provider's ref (after `nextTick`) is visible in the descendant and in the rendered text.
  - `changeStatus('publish')` called from the descendant reaches the provider's mock.
- `describe('useProvidedNote')`: with no `provideNote()` ancestor, mounting `Child` throws `useProvidedNote() needs a provideNote() ancestor`. Vue's missing-injection warning is expected first.
- `describe('providedNoteKey')`: asserts the key is a `symbol` whose description contains `note:provided`.

## Relationships
- `src/modules/notes/provided.ts`: the module under test. It supplies `provideNote`, `useProvidedNote`, `providedNoteKey` and the `ProvidedNote` type.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`, which builds the note fixture.
- `tests/support/unit/expect-warning.ts`: supplies `expectWarning`, used to assert the `injection "Symbol(note:provided)" not found` warning in the missing-provider test.

## Notes
- `ProvidedNote` has `note` (a ref of `Note | undefined`), `changeStatus` and `busy` (a ref). `busy` is only filled with an empty `ref()` here and is never asserted on.
- `childContext` is shared state across tests. Each test relies on its own mount to overwrite it.

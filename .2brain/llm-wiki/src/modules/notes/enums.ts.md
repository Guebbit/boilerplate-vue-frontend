---
source: src/modules/notes/enums.ts
source_sha256: 8aa94c290fb818fa071a0e6f72a425112eb4fc98525e56ed8e534041ab0fbde3
context_sha256: 3567e2b23d4cfeefca1ba2ad3a37da5c5b04eeb62fb45ae9faac23899b180807
generated_at: 2026-12-14T10:51:50.576630+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/enums.ts

## Purpose
Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). A `.vue` file may not import `@api` directly, so this file acts as an intermediary. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.

## Key elements
- `NoteStatus`: re-exported from `@api`. It is the note status enum used for the list's status filter.
- `NoteSortItem`: re-exported from `@api`. It is the sort-option enum for the notes list.

## Relationships
- `src/modules/notes/index.ts`: the barrel publishes these enums, so siblings read them from `@/modules/notes`.
- `src/modules/notes/views/NotesList.vue`: a template that branches on these enums, so it consumes them without importing `@api` itself.
- `src/modules/notes/tests/publication.spec.ts`: a test whose name suggests it checks that the module publishes these exports. The file content doesn't show this, so confirm it in the spec.

## Notes
- The file contains no logic. Each enum is re-exported individually, and any change to the enums happens in the generated API.
- To add another enum for templates, add it to the `export { ... } from '@api'` list here and make sure the barrel publishes it.

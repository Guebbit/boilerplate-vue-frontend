---
source: src/modules/notes/enums.ts
source_sha256: 8aa94c290fb818fa071a0e6f72a425112eb4fc98525e56ed8e534041ab0fbde3
context_sha256: 3567e2b23d4cfeefca1ba2ad3a37da5c5b04eeb62fb45ae9faac23899b180807
generated_at: 2026-12-14T08:20:27.563350+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/enums.ts

## Purpose
Re-exports the runtime enum constants that the notes module's templates branch on, taken from the generated API (`@api`). It exists because a `.vue` file may not import `@api` directly, so this file acts as the intermediate import point. The enums cover the note lifecycle: the list's status filter, its sort, and its URL state.

## Key elements
- `NoteStatus`: re-exported from `@api`. Note status values, used by the list's status filter.
- `NoteSortItem`: re-exported from `@api`. Sort options for the notes list.

## Relationships
- `src/modules/notes/index.ts`: the barrel publishes these enums, so sibling modules read them from `@/modules/notes`.
- `src/modules/notes/views/NotesList.vue`: a template that branches on these enums. It is the kind of `.vue` file this re-export exists for.
- `src/modules/notes/tests/publication.spec.ts`: related in the dependency graph. Nothing in the file shows how it uses the enums.

## Notes
- The file contains no logic. It only has a named re-export, one entry per enum, with no wrapper or modification.
- Add new runtime enums here one at a time, rather than importing `@api` from `.vue` files.

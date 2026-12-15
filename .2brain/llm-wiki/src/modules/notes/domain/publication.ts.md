---
source: src/modules/notes/domain/publication.ts
source_sha256: 11fbdb545ee70bb7a329c0a0c36adcce92ec70f77a152dfa1f10eb6712be5667
context_sha256: 07e61e91d0b219136babde5e3cf0ad0a8964a1df88ef284c8729ccfb2b918032
generated_at: 2026-12-14T10:51:46.546563+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/domain/publication.ts

## Purpose
Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone doesn't mean "live". The status does. The file only interprets fields the server already sent and returns a verdict, not display copy.

## Key elements
- `PublicationState`: the union `'live' | 'withdrawn' | 'never'`.
  - `live`: published now.
  - `withdrawn`: published once, since archived or back in draft.
  - `never`: never published, even if archived.
- `Publication`: the result shape, `{ state, firstPublishedAt? }`. `firstPublishedAt` is absent when the state is `never`.
- `publicationOf({ status, publishedAt })`: the rule itself. It takes `Pick<Note, 'status' | 'publishedAt'>` from `@types`.
  - `published` gives `live`, carrying `publishedAt` through as `firstPublishedAt`.
  - `draft` or `archived` gives `withdrawn` if `publishedAt` is set, otherwise `never`.

## Relationships
- `src/modules/notes/domain/index.ts`: the domain barrel for the notes module. The file is in the same folder.
- `src/modules/notes/tests/publication.spec.ts`: the spec for this rule.
- `src/modules/notes/views/NoteTarget.vue` and `src/modules/notes/views/NotesList.vue`: views in the same module. They are graph neighbors of this file, so they presumably consume the verdict. The file itself shows no consumer code.
- `@types`: supplies the `Note` type.

## Notes
- The `switch` has no default branch and covers every generated `Note` status. If the contract adds a status, this function stops compiling until the new status is placed.
- Don't treat `publishedAt` as a "is live" flag. A withdrawn note keeps its first-publish date across archive and restore.
- The header says to delete the file if your record has no field whose meaning depends on another.

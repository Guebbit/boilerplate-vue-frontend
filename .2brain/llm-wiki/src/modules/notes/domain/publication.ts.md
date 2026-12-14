---
source: src/modules/notes/domain/publication.ts
source_sha256: 11fbdb545ee70bb7a329c0a0c36adcce92ec70f77a152dfa1f10eb6712be5667
context_sha256: 07e61e91d0b219136babde5e3cf0ad0a8964a1df88ef284c8729ccfb2b918032
generated_at: 2026-12-14T08:20:23.873334+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/domain/publication.ts

## Purpose
Defines the reading rule for what a note's publication means on screen. It turns the note's `status` and `publishedAt` into a single `Publication` verdict. `publishedAt` is stamped on the first publish and never moved or cleared, so the date alone cannot tell you whether a note is live. The status decides that. The file only interprets fields the server already sent. It returns a verdict, not display copy.

## Key elements
- `PublicationState`: the union `'live' | 'withdrawn' | 'never'`.
  - `live`: published now.
  - `withdrawn`: published once, then archived or returned to draft.
  - `never`: never published, even if archived.
- `Publication`: the result shape, `{ state, firstPublishedAt? }`. `firstPublishedAt` is absent when the state is `never`.
- `publicationOf({ status, publishedAt })`: the rule itself. It takes `Pick<Note, 'status' | 'publishedAt'>` and switches on `status`:
  - `published` returns `live` with `firstPublishedAt` set to `publishedAt`.
  - `draft` or `archived` returns `withdrawn` with the stamp if `publishedAt` is set, otherwise `never`.

## Relationships
- Imports the `Note` type from `@types`.
- Neighbors:
  - `src/modules/notes/domain/index.ts` sits in the same domain folder.
  - `src/modules/notes/tests/publication.spec.ts` tests the rule.
  - `src/modules/notes/views/NoteTarget.vue` and `src/modules/notes/views/NotesList.vue` are views in the same module, so they are the screens that show a note's publication.

## Notes
- The `switch` over `status` has no default case. It covers every generated status, so a status added to the contract stops compiling here until it is placed.
- Don't treat a present `publishedAt` as "live". It persists across archive and restore.
- The module header says to delete this rule if your record has no field whose meaning depends on another.

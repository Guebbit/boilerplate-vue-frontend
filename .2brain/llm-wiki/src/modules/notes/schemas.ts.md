---
source: src/modules/notes/schemas.ts
source_sha256: 4ff1cf265ab5c32bd3ea6a48484934b8796a0e9723a5268101c7d44b38994d63
context_sha256: 5f12721c0149b78312e75327f3fdcf41aeb45018e46554dfeeb7d69e9f3e4c0c
generated_at: 2026-12-29T06:05:46.933896+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/schemas.ts

## Purpose
Defines the Zod validation schema for the note form. A single schema serves both create and edit, because the note's status is not a form field. A new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks, resolved at parse time via `translate`.

## Key elements
- `noteFormSchema` (exported): `z.object` with three fields:
  - `title`: required string, with a max length of `createNoteBodyTitleMax`.
  - `body`: required string, with a max length of `createNoteBodyBodyMax`.
  - `imageUpload`: validated by `imageUploadSchema` from `@/infrastructure/utils/uploads.ts`.
- `noteTitleSchema` and `noteBodySchema` (module-private): the string rules behind `title` and `body`. Each requires a non-empty string and enforces its max length. Their messages are the `note-form.*` keys `title-required`, `title-too-long`, `body-required` and `body-too-long`.

## Relationships
- Imports the max-length constants `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from the generated `@api/schemas` contract, so bounds are never restated here.
- Imports `translate` from `@/i18n` for the error messages.
- Imports `imageUploadSchema` from `@/infrastructure/utils/uploads.ts`.
- `views/NoteCreate.vue` and `views/NoteEdit.vue` are its neighbors in the graph, so presumably they use the schema for their forms.
- `tests/schemas.spec.ts` and `tests/schemas-i18n.spec.ts` are the neighboring specs, presumably covering validation behavior and message localization.

## Notes
- The module comment says the cover image is picked on the edit form only, yet the schema includes `imageUpload` unconditionally.
- A deployment may set a lower body-length ceiling than the contract's. Only the server knows it, and its 422 reaches the field through `applyServerErrors`, not through this schema.
- Messages are thunks (`error: () => translate(...)`), so they follow the active locale at parse time, not at module load.

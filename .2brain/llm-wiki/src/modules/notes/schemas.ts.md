---
source: src/modules/notes/schemas.ts
source_sha256: 4ff1cf265ab5c32bd3ea6a48484934b8796a0e9723a5268101c7d44b38994d63
context_sha256: 5f12721c0149b78312e75327f3fdcf41aeb45018e46554dfeeb7d69e9f3e4c0c
generated_at: 2026-12-29T05:11:07.644476+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/schemas.ts

## Purpose
Defines the Zod validation schema for the note form. A single schema covers both creating and editing a note, because the status is not a form field. Error messages are i18n thunks, so they are translated when the schema parses, not when it is defined. Length bounds come from the generated API contract schemas and are not restated here.

## Key elements
- `noteFormSchema` (exported): a `z.object` with three fields:
  - `title`: a required string, at most `createNoteBodyTitleMax` characters.
  - `body`: a required string, at most `createNoteBodyBodyMax` characters.
  - `imageUpload`: validated with `imageUploadSchema`, imported from `@/infrastructure/utils/uploads.ts`.
- `noteTitleSchema` and `noteBodySchema` (module-private): the per-field string rules. Each has a "required" message for a missing value or an empty string (`.min(1)`), and a "too long" message for a value over the max. The message keys are `note-form.title-required`, `note-form.title-too-long`, `note-form.body-required` and `note-form.body-too-long`.

## Relationships
- Imports `translate` from `@/i18n` to resolve error messages at parse time.
- Imports `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from `@api/schemas` (the generated contract).
- Imports `imageUploadSchema` from `@/infrastructure/utils/uploads.ts`.
- `views/NoteCreate.vue` and `views/NoteEdit.vue` are the neighboring views for creating and editing a note. The module doc says both forms share this schema.
- `tests/schemas.spec.ts` and `tests/schemas-i18n.spec.ts` are the neighboring specs for this file. The names suggest they cover validation and message translation.

## Notes
- The schema has no status field. A new note is always a draft, and the status changes through a separate path.
- A deployment may set a lower body ceiling than the contract max, and only the server knows it. The server's 422 response reaches the field through `applyServerErrors`, not through this schema.
- The module doc says the cover is picked on the edit form only. The schema still has an `imageUpload` field.

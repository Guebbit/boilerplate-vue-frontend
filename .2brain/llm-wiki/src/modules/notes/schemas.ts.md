---
source: src/modules/notes/schemas.ts
source_sha256: 6b823667c65f4d62732a7a99a97ea54a33b842e1598099e87aa40fe5e6619444
context_sha256: 5f12721c0149b78312e75327f3fdcf41aeb45018e46554dfeeb7d69e9f3e4c0c
generated_at: 2026-12-14T08:21:21.070283+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/schemas.ts

## Purpose
Defines the Zod validation schema for the note form. A single schema serves both creating and editing a note, because the status is not a form field: a new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks resolved at parse time, and length bounds come from the generated API contract rather than being restated here.

## Key elements
- `noteFormSchema` (exported): `z.object` with `title` and `body`, which are the only form fields.
- `noteTitleSchema` (internal): a string that is required (`min(1)`) and capped at `createNoteBodyTitleMax`. Its messages are `note-form.title-required` and `note-form.title-too-long`.
- `noteBodySchema` (internal): a string that is required (`min(1)`) and capped at `createNoteBodyBodyMax`. Its messages are `note-form.body-required` and `note-form.body-too-long`.

## Relationships
- Imports `translate` from `@/i18n` to resolve messages lazily.
- Imports `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from `@api/schemas`, the generated contract.
- `src/modules/notes/views/NoteCreate.vue` and `src/modules/notes/views/NoteEdit.vue` are the neighbors in the graph. Both forms use this schema, which is why it is shared.
- `src/modules/notes/tests/schemas.spec.ts` covers the validation rules. `src/modules/notes/tests/schemas-i18n.spec.ts` covers the localized messages.

## Notes
- Each message is wrapped in `error: () => translate(...)`, so it is translated when parsing runs and not when the module loads.
- A deployment may set a lower body-length ceiling that only the server knows. Its 422 response reaches the field through `applyServerErrors`, not through this schema.
- The bounds are named after the create-note request body (`createNoteBody…Max`). The edit form reuses them.
- The module doc points to `docs/understand/request-flow.md`.

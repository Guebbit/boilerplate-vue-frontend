---
source: src/modules/notes/schemas.ts
source_sha256: 6b823667c65f4d62732a7a99a97ea54a33b842e1598099e87aa40fe5e6619444
context_sha256: 5f12721c0149b78312e75327f3fdcf41aeb45018e46554dfeeb7d69e9f3e4c0c
generated_at: 2026-12-14T10:52:52.100460+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/schemas.ts

## Purpose

Defines the Zod validation schema for the note form. A single schema serves both creating and editing a note, because the status is not a form field. A new note is always a draft, and status changes go through a separate path. Error messages are i18n thunks, resolved at parse time. Length bounds come from the generated API contract rather than being restated here.

## Key elements

- `noteFormSchema` (exported): `z.object` with `title` and `body`.
- `noteTitleSchema` (internal): a string that is required (min 1) and at most `createNoteBodyTitleMax`. Its messages are `note-form.title-required` and `note-form.title-too-long`.
- `noteBodySchema` (internal): a string that is required (min 1) and at most `createNoteBodyBodyMax`. Its messages are `note-form.body-required` and `note-form.body-too-long`.

## Relationships

- Imports `translate` from `@/i18n`. Each error is a function, `() => translate(...)`, so the locale is read when parsing runs rather than when the module loads.
- Imports `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from `@api/schemas`, the generated contract.
- `src/modules/notes/views/NoteCreate.vue` and `src/modules/notes/views/NoteEdit.vue` are the neighbors that use this form schema.
- `src/modules/notes/tests/schemas.spec.ts` and `src/modules/notes/tests/schemas-i18n.spec.ts` are the neighbor tests. The names suggest they cover validation behavior and localized messages.

## Notes

- A deployment may set a lower body ceiling than the contract. Only the server knows it, and its 422 response reaches the field through `applyServerErrors`, not through this schema.
- The module doc points to `docs/understand/request-flow.md`.

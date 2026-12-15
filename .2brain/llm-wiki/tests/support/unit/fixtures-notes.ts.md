---
source: tests/support/unit/fixtures-notes.ts
source_sha256: ef4201fc10a250cb2e6f4a490b32796b3fd0d1d05ec9e5bbed93f71ac94692d5
context_sha256: 9a1c5b90d2cff339cf498d898f4dabb26a5e034399ac40a391fddebf3a06a3e3
generated_at: 2026-12-14T12:03:57.839170+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-notes.ts

## Purpose
Typed test-data factory for the `notes` module's contract entity. It gives unit specs a valid `Note` (as `GET /notes/{id}` returns it) and validates the result against the generated API schema. A spec that overrides a field with a value the contract refuses therefore fails at the factory. The file is marked `// requires-module: notes` and is deleted along with the module.

## Key elements
- `aNote(overrides?: Partial<Note>): Note` is the only export. It builds a note from defaults and spreads `overrides` over them.
  - Defaults: `id: 'ex-1'`, `title: 'A title'`, `body: 'A body'`, `status: 'draft'`, `userId: 'u-1'`, `createdAt: '2026-01-01T00:00:00.000Z'`.
  - `actions` defaults to `publish`, `archive`, `unarchive`, `update` and `delete` all `false`.
  - It calls `contractBody<Note>(GetNoteByIdResponse, …)` to do the validation.

## Relationships
- Uses `contractBody` from `tests/support/unit/orval-fixture-schema.ts` to parse the object against the schema.
- Uses `GetNoteByIdResponse` from `@api/schemas` (the generated schema) and the `Note` type from `@types`.
- Consumed by the notes specs `note-status-actions.spec.ts`, `provided.spec.ts`, `store.spec.ts` and `use-note-transition.spec.ts`. It is also consumed by `tests/unit/app/forget-viewer-queries.spec.ts`.

## Notes
- Parsing is only a check. The factory returns the original merged object, not the parsed output, so schema transforms or coercions are not applied to it.
- Because the defaults are validated, changes to the generated schema's required fields can break every spec that calls `aNote`.

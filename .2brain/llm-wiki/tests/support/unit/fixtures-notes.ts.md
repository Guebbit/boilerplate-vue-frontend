---
source: tests/support/unit/fixtures-notes.ts
source_sha256: ef4201fc10a250cb2e6f4a490b32796b3fd0d1d05ec9e5bbed93f71ac94692d5
context_sha256: 0b1ed330c7e83e218c95f110c80e339a5077b7ab96fcefa60dd2701af9df4b95
generated_at: 2026-12-29T06:19:19.072212+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-notes.ts

## Purpose
Typed test-fixture factory for the `notes` module's contract entity. It builds valid `Note` objects for unit specs and validates them against the generated API schema, so an override the contract rejects fails inside the factory instead of in the spec. The file is marked `// requires-module: notes` and is deleted along with the module.

## Key elements
- `aNote(overrides?: Partial<Note>): Note`: returns a complete note shaped like a `GET /notes/{id}` response.
  - Defaults: `id: 'ex-1'`, `title: 'A title'`, `body: 'A body'`, `status: 'draft'`, `userId: 'u-1'`, `createdAt: '2026-01-01T00:00:00.000Z'`.
  - `actions` defaults to all `false` (`publish`, `archive`, `unarchive`, `update`, `delete`).
  - Fields in `overrides` are spread last, so they replace the defaults.

## Relationships
- Calls `contractBody` from `./orval-fixture-schema.ts` with the `GetNoteByIdResponse` schema (from `@api/schemas`). That call does the validation.
- Uses the `Note` type from `@types`.
- The notes specs import it as their fixture source: `note-edit-unsaved`, `note-status-actions`, `notes-list-view`, `provided`, `store` and `use-note-transition` under `src/modules/notes/tests/`.
- `tests/unit/app/forget-viewer-queries.spec.ts` also depends on it.

## Notes
- `contractBody` parses the value against the schema, but the factory returns the original object, not the parsed result. Any schema transforms or coercions therefore don't show up in what specs receive.
- Partial `actions` overrides replace the whole `actions` object, because the spread is shallow. Pass all five flags if you override it.

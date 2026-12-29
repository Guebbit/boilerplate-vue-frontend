---
source: tests/support/unit/fixtures-notes.ts
source_sha256: ef4201fc10a250cb2e6f4a490b32796b3fd0d1d05ec9e5bbed93f71ac94692d5
context_sha256: 0b1ed330c7e83e218c95f110c80e339a5077b7ab96fcefa60dd2701af9df4b95
generated_at: 2026-12-29T05:15:29.925725+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-notes.ts

## Purpose
A typed test-data factory for the `notes` module's contract entity, `Note`. Specs call it to get a valid note and override only the fields they care about. The file is tied to the `notes` module (header `// requires-module: notes`) and is deleted along with it.

## Key elements
- `aNote(overrides?: Partial<Note>): Note`: the only export. It builds a note with fixed defaults and spreads `overrides` over them. The defaults are:
  - `id: 'ex-1'`
  - `title: 'A title'`
  - `body: 'A body'`
  - `status: 'draft'`
  - `userId: 'u-1'`
  - `createdAt: '2026-01-01T00:00:00.000Z'`
  - `actions`: `publish`, `archive`, `unarchive`, `update` and `delete`, all `false`
- The result is checked with `contractBody<Note>(GetNoteByIdResponse, …)`. If an override violates the generated schema, the factory itself fails.

## Relationships
- Imports `contractBody` from `./orval-fixture-schema.ts`. That helper does the schema validation.
- Imports `GetNoteByIdResponse` from `@api/schemas` (the generated contract schema) and the `Note` type from `@types`.
- The notes specs under `src/modules/notes/tests/` use it as a fixture source. These are `note-edit-unsaved`, `note-status-actions`, `notes-list-view`, `provided`, `store` and `use-note-transition`.
- `tests/unit/app/forget-viewer-queries.spec.ts` also depends on it.

## Notes
- The value returned is the original object, not the parsed output. Parsing only validates it, so schema transforms or defaults are not applied to what specs receive.
- Defaults model `GET /notes/{id}`, so every `actions` flag is `false`. Specs that need an action to be allowed must override `actions`.
- An override replaces `actions` as a whole, because the spread is shallow. A partial `actions` object may therefore fail the contract check.

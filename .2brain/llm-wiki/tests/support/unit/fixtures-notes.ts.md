---
source: tests/support/unit/fixtures-notes.ts
source_sha256: ef4201fc10a250cb2e6f4a490b32796b3fd0d1d05ec9e5bbed93f71ac94692d5
context_sha256: 9a1c5b90d2cff339cf498d898f4dabb26a5e034399ac40a391fddebf3a06a3e3
generated_at: 2026-12-14T08:52:04.433094+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-notes.ts

## Purpose
Typed test-data factory for the `notes` module's contract entity. It provides `aNote`, which builds a valid `Note` and validates it against the generated `GetNoteByIdResponse` schema. If a spec overrides a field with a value the contract rejects, the factory fails right there. The file is marked `// requires-module: notes`, so it is deleted along with the module.

## Key elements
- `aNote(overrides?: Partial<Note>): Note`: returns a `Note` shaped like a `GET /notes/{id}` response.
  - Defaults: `id: 'ex-1'`, `title: 'A title'`, `body: 'A body'`, `status: 'draft'`, `userId: 'u-1'`, `createdAt: '2026-01-01T00:00:00.000Z'`.
  - `actions` defaults to all `false` for `publish`, `archive`, `unarchive`, `update` and `delete`.
  - Any `overrides` are spread last, so they replace the defaults.

## Relationships
- Uses `contractBody` from `tests/support/unit/orval-fixture-schema.ts` to check the object against the schema.
- Imports `GetNoteByIdResponse` from `@api/schemas` (the generated contract) and the `Note` type from `@types`.
- Consumed by the notes specs `note-status-actions.spec.ts`, `provided.spec.ts`, `store.spec.ts` and `use-note-transition.spec.ts`, and by `tests/unit/app/forget-viewer-queries.spec.ts`.

## Notes
- The returned value is the original object, not the schema's parse output. The parse is only a validity check.
- Override only the fields a case cares about; everything else keeps contract-valid defaults.

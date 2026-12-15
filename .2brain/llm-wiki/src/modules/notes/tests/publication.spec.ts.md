---
source: src/modules/notes/tests/publication.spec.ts
source_sha256: e955a5b5910c6e37e42ae177359c5fa688648ba7e1a9ab65da26795962f1a224
context_sha256: a67320e1f4403928b48d69e0a1a2af6d3668c1ec84db8a2508aadabd65071ced
generated_at: 2026-12-14T10:56:02.958293+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/publication.spec.ts

## Purpose
Vitest spec for `publicationOf`, the template's single rule for reading a note's publication state from its `status` and optional `publishedAt`. The input space is three statuses times date present/absent, so the tests enumerate every case instead of using property-based testing. It pins one trap: `publishedAt` is stamped on first publish and never cleared, so the date alone must never read as "live".

## Key elements
- `FIRST`: a fixed ISO timestamp (`2026-01-01T00:00:00.000Z`) used as the first-publish stamp.
- Table-driven `it.each` over all six status/date combinations, expecting:
  - `published` + date → `{ state: 'live', firstPublishedAt: FIRST }`
  - `published` + no date → `{ state: 'live', firstPublishedAt: undefined }` (the contract makes the date optional)
  - `archived` or `draft` + date → `{ state: 'withdrawn', firstPublishedAt: FIRST }`
  - `archived` or `draft` + no date → `{ state: 'never' }`
- "never reads the date alone as live": loops over every `NoteStatus` value other than `'published'`, with a date set, and asserts `state` is not `'live'`.
- "keeps the first publish when a note is published again": a `published` note with a date still returns that date as `firstPublishedAt`.

## Relationships
- Imports `publicationOf` from `src/modules/notes/domain/index.ts`, the function under test. The implementation lives in `src/modules/notes/domain/publication.ts`.
- Imports `NoteStatus` from `src/modules/notes/enums.ts` and iterates over its values so the "not live" check covers every status the enum defines.

## Notes
- The table passes statuses as string literals (`as const`) rather than `NoteStatus` members.
- The `never` results are compared with `toEqual` against `{ state: 'never' }`, with no `firstPublishedAt` key. `toEqual` ignores keys whose value is `undefined`.

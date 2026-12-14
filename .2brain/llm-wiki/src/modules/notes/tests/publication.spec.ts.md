---
source: src/modules/notes/tests/publication.spec.ts
source_sha256: e955a5b5910c6e37e42ae177359c5fa688648ba7e1a9ab65da26795962f1a224
context_sha256: a67320e1f4403928b48d69e0a1a2af6d3668c1ec84db8a2508aadabd65071ced
generated_at: 2026-12-14T08:24:11.303453+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/publication.spec.ts

## Purpose
Vitest spec for `publicationOf`, the template's single rule for reading a note's publication state from its `status` and `publishedAt`. The input space is three statuses times a date present or absent, so the spec lists every case rather than using property-based testing. It pins one trap: `publishedAt` is stamped on the first publish and never cleared, so the date alone must never read as "live".

## Key elements
- `FIRST`: a fixed ISO timestamp (`2026-01-01T00:00:00.000Z`) used as the first-publish stamp.
- Table-driven `it.each` (six cases) over `publicationOf({ status, publishedAt })`, checked with `toEqual`:
  - `published` with a date gives `{ state: 'live', firstPublishedAt: FIRST }`.
  - `published` without a date gives `{ state: 'live', firstPublishedAt: undefined }`. The contract makes the date optional.
  - `archived` or `draft` with a date gives `{ state: 'withdrawn', firstPublishedAt: FIRST }`.
  - `archived` or `draft` without a date gives `{ state: 'never' }`.
- "never reads the date alone as live": loops over every `NoteStatus` value except `'published'`, with `publishedAt` set. It asserts that `state` is not `'live'`.
- "keeps the first publish when a note is published again": a `published` note with a date keeps `firstPublishedAt` equal to `FIRST`.

## Relationships
- `src/modules/notes/domain/index.ts`: the import path (`../domain`) from which `publicationOf` is imported.
- `src/modules/notes/domain/publication.ts`: the implementation of `publicationOf` that the spec exercises.
- `src/modules/notes/enums.ts`: supplies `NoteStatus`. The loop test iterates all of its values, so any status added later is covered automatically.

## Notes
- The table uses plain string literals (`'published'`, `'archived'`, `'draft'`) with `as const`. The loop test uses the `NoteStatus` enum values.
- A withdrawn note is any non-published status that still has a date. `never` is any non-published status without one.

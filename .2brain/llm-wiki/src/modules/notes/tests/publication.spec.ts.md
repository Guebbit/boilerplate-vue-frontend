---
source: src/modules/notes/tests/publication.spec.ts
source_sha256: 88932480031b3ea2520dd58696287c6fee7c704f0193f7a9d4b9781f0b267b49
context_sha256: a67320e1f4403928b48d69e0a1a2af6d3668c1ec84db8a2508aadabd65071ced
generated_at: 2026-12-24T23:21:20.186848+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/publication.spec.ts

## Purpose
Vitest spec for `publicationOf`, the template's single rule for reading a note's publication state. The input space is three statuses times a date present or absent, so the tests enumerate every case instead of using property-based testing. The spec guards one trap. `publishedAt` is stamped on the first publish and never cleared, so the date alone must never read as "live".

## Key elements
- `FIRST`: a fixed ISO timestamp (`2026-01-01T00:00:00.000Z`) used as the first-publish stamp.
- `it.each` table: six cases, each calling `publicationOf({ status, publishedAt })` and comparing with `toEqual`:
  - `published` with a date → `{ state: 'live', firstPublishedAt: FIRST }`
  - `published` without a date → `{ state: 'live', firstPublishedAt: undefined }`. The contract makes the date optional.
  - `archived` with a date → `{ state: 'withdrawn', firstPublishedAt: FIRST }`
  - `archived` without a date → `{ state: 'never' }`
  - `draft` with a date → `{ state: 'withdrawn', firstPublishedAt: FIRST }`
  - `draft` without a date → `{ state: 'never' }`
- "never reads the date alone as live" test: loops over every `NoteStatus` value except `'published'`, passes `publishedAt: FIRST`, and asserts `state` is not `'live'`.

## Relationships
- `src/modules/notes/domain/index.ts`: the module the spec imports `publicationOf` from (via `../domain`).
- `src/modules/notes/domain/publication.ts`: not imported directly. Given the name, it is presumably where `publicationOf` is implemented, but that is not shown in this file.
- `src/modules/notes/enums.ts`: supplies `NoteStatus`. The guard test iterates all of its values other than `'published'`, so any status added later is checked automatically.

## Notes
- The `it.each` table is declared `as const` and uses string literals for `status`. The guard test uses the `NoteStatus` enum values.
- `'never'` results contain no `firstPublishedAt` key. `toEqual` treats a missing key and an `undefined` value as equal, so this spec doesn't distinguish them.
- A withdrawn note (archived or draft) keeps its original `firstPublishedAt`.

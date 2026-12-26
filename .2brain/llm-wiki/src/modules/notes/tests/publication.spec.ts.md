---
source: src/modules/notes/tests/publication.spec.ts
source_sha256: 88932480031b3ea2520dd58696287c6fee7c704f0193f7a9d4b9781f0b267b49
context_sha256: a67320e1f4403928b48d69e0a1a2af6d3668c1ec84db8a2508aadabd65071ced
generated_at: 2026-12-24T23:41:13.596835+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/publication.spec.ts

## Purpose
Vitest spec for `publicationOf`, the notes module's single rule for reading a note's publication state. Because the input space is small (three statuses × date present/absent), the tests enumerate every combination instead of using property-based testing. The spec exists to pin one trap: `publishedAt` is stamped on first publish and never cleared, so the date alone must never read as "live".

## Key elements
- `FIRST`: a fixed ISO timestamp (`2026-01-01T00:00:00.000Z`) used as the first-publish stamp.
- Table-driven `it.each` over all six status/date combinations. Each case calls `publicationOf({ status, publishedAt })` and checks the result with `toEqual`:
  - `published` + date → `{ state: 'live', firstPublishedAt: FIRST }`
  - `published`, no date → `{ state: 'live', firstPublishedAt: undefined }`. The case label says the contract makes the date optional.
  - `archived` + date → `{ state: 'withdrawn', firstPublishedAt: FIRST }`
  - `archived`, no date → `{ state: 'never' }`
  - `draft` + date → `{ state: 'withdrawn', firstPublishedAt: FIRST }`
  - `draft`, no date → `{ state: 'never' }`
- Guard test "never reads the date alone as live": loops over every `NoteStatus` value other than `'published'`, passes `FIRST` as the date, and asserts the state is not `'live'`.

## Relationships
- `src/modules/notes/domain/index.ts`: the import path (`../domain`) for `publicationOf`.
- `src/modules/notes/domain/publication.ts`: presumably where `publicationOf` is defined, but this file doesn't import it directly.
- `src/modules/notes/enums.ts`: provides `NoteStatus`. The guard test iterates over all of its values, so a status added to the enum is automatically covered by that test.

## Notes
- The table cases use string literals for status (`as const`). Only the guard test uses the `NoteStatus` enum.
- The `{ state: 'never' }` expectations carry no `firstPublishedAt` key. `toEqual` ignores keys whose value is `undefined`, so these cases don't distinguish an absent key from an `undefined` one.
- The `published`/no-date case expects `state: 'live'`. Status alone decides "live".

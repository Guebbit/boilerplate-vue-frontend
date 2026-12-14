---
source: src/modules/notes/tests/lighthouse.ts
source_sha256: 247365490672032416ea51e426276d5fd2a300bff47f45104d0104855744fd53
context_sha256: 7acb346f551453fdaf19874c58a3af0448cc79e306b90ebd9f959488e31c1cf3
generated_at: 2026-12-14T08:22:23.675147+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/lighthouse.ts

## Purpose
Declares the note module's Lighthouse case: the single public page, a published note viewed by a guest. Each module contributes its own cases, per the `docs/understand/tours.md` reference in the file header.

## Key elements
- `lighthouseCases` — a readonly array of `LighthouseCase` objects exported for this module. It currently has one entry:
  - `name: 'note/published'`
  - `route: '/en/notes/published/65e1a0000000000000000e04'`

## Relationships
- Imports the `LighthouseCase` type from `tests/support/lighthouse/case.ts`, which defines the shape each entry must satisfy. This is a type-only import.

## Notes
- The route's id is the admin's seeded published note. A comment says it is the backend demo scenario's pinned id, so the case depends on that seed data staying unchanged.
- The route uses the `/en` locale prefix.

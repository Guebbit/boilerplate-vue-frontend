---
source: src/modules/notes/tests/schemas.spec.ts
source_sha256: c356aa357819422b6fcfc635c2651029dda6f88786a47a3b7a4d4ca8e974857a
context_sha256: f0845027fab40422d3a729dbbe1bcb6453fd187cdce02a596ddc5a475b9712c6
generated_at: 2026-12-14T10:56:35.595101+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/schemas.spec.ts

## Purpose
Vitest spec for `noteFormSchema`, the validation schema shared by the note create and edit forms. It checks which inputs the form refuses, and it takes its length limits from the generated API contract rather than hard-coding them.

## Key elements
- `VALID`: a baseline submission (`title` and `body`) that individual tests copy and modify.
- `describe('noteFormSchema')` contains these cases:
  - **Status ignored**: parsing `{ ...VALID, status: 'published' }` returns exactly `VALID`, so the `status` key is dropped. Status is not a form field and has its own separate path.
  - **Valid input**: a title and a body pass `safeParse`.
  - **Empty fields**: an empty `title` or an empty `body` is refused. A parameterized `it.each` runs this once per field.
  - **Title ceiling**: a title of exactly `createNoteBodyTitleMax` characters passes, and one character more fails.
  - **Body ceiling**: a body of exactly `createNoteBodyBodyMax` characters passes, and one character more fails.

## Relationships
- Imports `noteFormSchema` from `../schemas` (`src/modules/notes/schemas.ts`), which is the only unit under test.
- Imports `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from `@api/schemas`, the generated contract. The boundary tests follow those values, so they track contract changes automatically.

## Notes
- The tests probe the exact boundary (max and max + 1), so they will catch the form schema drifting from the generated contract limits.
- The status test asserts that unknown or extra keys are stripped from the parsed output, not rejected.

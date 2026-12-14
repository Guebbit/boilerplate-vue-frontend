---
source: src/modules/notes/tests/schemas.spec.ts
source_sha256: c356aa357819422b6fcfc635c2651029dda6f88786a47a3b7a4d4ca8e974857a
context_sha256: f0845027fab40422d3a729dbbe1bcb6453fd187cdce02a596ddc5a475b9712c6
generated_at: 2026-12-14T08:24:39.424488+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/schemas.spec.ts

## Purpose
Vitest spec for `noteFormSchema`, the validation schema shared by the note create and edit forms. It checks what the schema accepts and refuses, and reads length limits from the generated API contract instead of hard-coding them.

## Key elements
- `VALID`: a baseline submission (`title: 'A title'`, `body: 'A body'`) that each test copies and modifies.
- `describe('noteFormSchema')` tests:
  - **Status ignored:** parsing `{ ...VALID, status: 'published' }` returns exactly `VALID`, so the form does not carry a status.
  - **Valid input:** a title and a body parse successfully.
  - **Empty fields:** an empty `title` or an empty `body` fails. This test is parameterised with `it.each`.
  - **Title ceiling:** a title of exactly `createNoteBodyTitleMax` characters passes, and one character more fails.
  - **Body ceiling:** a body of exactly `createNoteBodyBodyMax` characters passes, and one character more fails.

## Relationships
- Imports `noteFormSchema` from `../schemas` (`src/modules/notes/schemas.ts`), the only unit under test.
- Imports `createNoteBodyTitleMax` and `createNoteBodyBodyMax` from `@api/schemas` (the generated contract). The boundary tests use these constants, so they follow any change to the API limits.

## Notes
- The status is deliberately not a form field. The module comment says it "has its own door", meaning it is handled outside this schema.
- The ceiling tests check both sides of the boundary, at the limit and one over.
- The tests use `safeParse(...).success`, except the status test, which uses `parse` and `toEqual`. They assert only pass or fail, not error messages.

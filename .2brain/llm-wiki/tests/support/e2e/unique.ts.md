---
source: tests/support/e2e/unique.ts
source_sha256: 905acb964f856244190f89a43048c4ff1d54c950656db6228ade12fbd5f41af2
context_sha256: 96dfae8f2a6b4b7ca0eec0f6e698e83bf8668d6a4620739f7ac69fe133549326
generated_at: 2026-12-29T05:36:40.269138+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/unique.ts

## Purpose
Provides a single helper that generates a name fragment no other test run can have used. E2E specs share one backend, and that backend keeps whatever a run created. Names therefore have to be unique across runs.

## Key elements
- `unique(): string` returns `` `${Date.now()}-${random}` ``. The random part is a single `crypto.getRandomValues(new Uint32Array(1))` value, joined into a string.
  - The output is digits and one dash only, at most 24 characters.

## Relationships
- `src/modules/notes/tests/e2e/note.cy.ts` is the only listed neighbor. It is a Cypress e2e spec, and it is the kind of caller this helper is written for. The spec presumably uses `unique()` to name the data it creates.

## Notes
- The output is digits only, so it never spells a word. The file's comment says a webhook test sink answers 503 to a path containing "dead".
- It uses `crypto` rather than `Math.random`. The file's comment says CodeQL treats `Math.random` as a badly made secret wherever the name ends up near a sign-in.
- The value is a part of a name, not a full name. Callers add their own prefix or context.

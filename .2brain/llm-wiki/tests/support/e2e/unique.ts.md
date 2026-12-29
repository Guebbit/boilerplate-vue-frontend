---
source: tests/support/e2e/unique.ts
generated_at: 2026-12-29T06:18:20.721099+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/unique.ts

## Purpose
Provides a single helper, `unique()`, that generates a string part for names in end-to-end tests. Specs share one backend, and that backend keeps whatever a run created. Names built from this value therefore can't collide with names from any other run.

## Key elements
- `unique(): string` returns `` `${Date.now()}-${<random>}` ``. The random part is one `Uint32` from `crypto.getRandomValues`, joined into a digit string. The result is digits and one dash, at most 24 characters.

## Relationships
Used by these Cypress e2e specs to build unique resource names:
- `src/modules/api-keys/tests/e2e/api-keys.cy.ts`
- `src/modules/notes/tests/e2e/note.cy.ts`
- `src/modules/users/tests/e2e/actions.cy.ts`
- `src/modules/users/tests/e2e/users.cy.ts`
- `src/modules/webhooks/tests/e2e/actions.cy.ts`
- `src/modules/webhooks/tests/e2e/webhooks.cy.ts`

## Notes
- The output is digits and a dash only, so it never spells a word. The file's comment says a webhook test sink answers 503 to a path containing "dead", so a letter-based random string could break webhook tests.
- It uses `crypto.getRandomValues` instead of `Math.random`. The comment says CodeQL flags `Math.random` as a poorly made secret wherever the name ends up near a sign-in.
- It returns a name *part*, not a full name. Callers add their own prefix or context.

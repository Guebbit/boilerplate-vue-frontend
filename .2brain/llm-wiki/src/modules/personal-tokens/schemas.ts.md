---
source: src/modules/personal-tokens/schemas.ts
source_sha256: 12bc760b1f456df79b7e8b99ef277df9a95a3d16a53dd2e1d811c759d7219249
context_sha256: bf078a7ab4b98088d4390fd2b0413167a4b864be4e6032e2b320c03fc9382e73
generated_at: 2026-12-29T06:08:48.861529+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/schemas.ts

## Purpose
Defines the Zod validation schema for the personal-token mint (create) form. Error messages are i18n thunks, so they are translated when validation runs, not when the schema is defined.

## Key elements
- `personalTokenCreateSchema(maxExpiresAt)`: a schema factory that returns a `z.object` with three fields:
  - `name`: a string with at least 1 character and at most `createPersonalTokenBodyNameMax`, the limit imported from `@api/schemas`.
  - `permissions`: an array of strings with at least 1 entry.
  - `expiresAt`: a required string that must be in the future and must not be later than the maximum expiry.
- `maxExpiresAt: () => string | undefined`: a callback that returns the latest expiry the options answer published. If it returns `undefined`, the schema skips the upper-bound check, and only the server's 422 bounds the date.

## Relationships
- Imports `translate` from `@/i18n` to build every error message.
- Imports `createPersonalTokenBodyNameMax` from `@api/schemas`, so the name limit comes from the API contract.
- `views/PersonalTokenCreate.vue` is the form view that uses this schema.
- `tests/schemas.spec.ts` and `tests/schemas-i18n.spec.ts` test the validation rules and the translated messages.
- `scripts/lighthouse/evaluate.ts` is a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- Each error is a function (`error: () => translate(...)`), so the message follows the active locale at parse time.
- The message keys all use the `personal-tokens-form.*` prefix:
  - `name-required`
  - `name-too-long`
  - `permissions-required`
  - `expires-at-required`
  - `expires-at-past`
  - `expires-at-too-far`
- The "in the future" check compares against `Date.now()` each time validation runs.
- Because the schema is built by a factory, call it again if the max-expiry source changes. The callback is read lazily on each parse.

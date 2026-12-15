---
source: src/modules/api-keys/schemas.ts
source_sha256: d7b64fbec1ef2aaa4a849210151418afa480e0dfea6f6438aa1744575bcb6c5a
context_sha256: 73e301c923a9ec8068597172395230f50d22257064a9f18cf774ef0ae65df76f
generated_at: 2026-12-14T10:38:47.626090+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/schemas.ts

## Purpose
Defines the Zod validation schema for the API-key ("credential mint") creation form. Error messages are i18n thunks (`error: () => translate(...)`), so they are resolved at parse time and follow the current locale rather than being fixed when the schema is defined.

## Key elements
- `apiKeyCreateSchema` (exported): `z.object` with three fields:
  - `name`: required string, min length 1, max length `createApiKeyBodyNameMax`, which is imported from the API contract (`@api/schemas`) rather than restated here.
  - `permissions`: array of strings with at least one entry.
  - `expiresAt`: required string that must parse to a moment in the future (`new Date(value).getTime() > Date.now()`).
- `apiKeyNameSchema`, `apiKeyPermissionsSchema` and `apiKeyExpiresAtSchema` (module-private): the per-field schemas that make up the object above.
- Error message keys, all under `api-keys-form.*`: `name-required`, `name-too-long`, `permissions-required`, `expires-at-required`, `expires-at-past`.

## Relationships
- `src/modules/api-keys/views/ApiKeyCreate.vue`: the create form view, which is the consumer of `apiKeyCreateSchema`.
- `src/modules/api-keys/tests/schemas.spec.ts` and `src/modules/api-keys/tests/schemas-i18n.spec.ts`: tests for the schema's validation rules and its localized messages.
- Depends on `translate` from `@/i18n` and `createApiKeyBodyNameMax` from `@api/schemas`.

## Notes
- `expiresAt` is deliberately required, because a credential that never expires is never rotated.
- The past-date check is client-side only, as a courtesy. The server also returns 422 on the field for a past date.
- There is no client-side maximum for `expiresAt`. The server publishes the ceiling as `maxExpiresAt` in the list, and a mint beyond it gets a 422 on the field.
- The past-date check runs `Date.now()` at parse time, so the result depends on when validation runs.

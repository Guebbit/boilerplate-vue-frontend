---
source: src/modules/api-keys/tests/schemas-i18n.spec.ts
source_sha256: 70d706469449d8f8f4aa2034f43a618ad2bee33e37c87a0dec098701b25af3cd
context_sha256: 5ec9ccb829ac6a777ad61232e80b6efccf77bf106c1c726af04c613a008fd7b9
generated_at: 2026-12-14T10:40:36.809112+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/schemas-i18n.spec.ts

## Purpose
Verifies that the api-keys module's Zod schema (`apiKeyCreateSchema`) produces validation messages in the active locale, and that the schema agrees with the module's own English and Italian locale dictionaries. The general mechanism (thunked Zod messages re-resolving at parse time) is proven separately in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers the domain-specific wiring and lives with the module.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then awaits `nextTick()` so the locale change settles.
- `messagesOf(schema, value)`: runs `safeParse` and returns the issue messages, or `[]` if there is no error.
- `describe('api-keys schema messages')`: setup calls `wireModulesIntoCore()` and sets `en` in `beforeAll`. `afterEach` resets the locale to `en`.
- Test cases, each comparing against values read from the locale dictionaries under `api-keys-form`:
  - `name-required` in English, then in Italian, from the same schema object.
  - `name-too-long`, for a 201-character name.
  - `permissions-required`, in Italian, for an empty permissions array.
  - `expires-at-required`, when `expiresAt` is missing.
  - `expires-at-past`, for a timestamp 60 seconds in the past.
  - An empty object `{}` yields exactly the three required messages in order (name, permissions, expiry), never the parser's default wording.

## Relationships
- `src/modules/api-keys/schemas.ts`: provides `apiKeyCreateSchema`, the schema under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which is called in `beforeAll` to wire the modules into the core i18n instance before the tests run.

## Notes
- It uses the real vue-i18n instance rather than a mock `t`. A mock would only show that a key was looked up, and would still pass if the message were frozen in the wrong language.
- Expected strings come from the locale dictionaries, not hard-coded text, so the tests check key and locale agreement rather than specific wording.
- Most cases assert with `expect.arrayContaining`. Only the empty-form test asserts exact equality and order.

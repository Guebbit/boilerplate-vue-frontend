---
source: src/modules/users/tests/schemas-i18n.spec.ts
source_sha256: cea62bfd0f1a5487ee16015e20f9b33d44bc3ba272c4698b14a44620d9222f04
context_sha256: 6d62990a1bcddee31b3f0e6f36c28c3ed9abc4002e9cf64a5ce9a01044b649e2
generated_at: 2026-12-19T06:23:01.583764+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/schemas-i18n.spec.ts

## Purpose
Domain-level test proving that the users module's Zod schemas and its locale dictionaries agree: validation messages follow the active locale. The general mechanism (a thunked Zod message re-resolves at parse time) is tested once elsewhere, in `tests/cross-cutting/schemas-i18n.spec.ts`, with an invented schema. This file checks the real users schemas against the module's English and Italian locale dictionaries, so it lives with the module.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then awaits `nextTick()`, so the locale switch has settled before assertions run.
- `messagesOf(schema, value)`: runs `safeParse` and returns the issue messages in the current locale, or `[]` if parsing succeeds.
- `describe('users schema messages')`:
  - `beforeAll` calls `wireModulesIntoCore()` and sets the locale to `en`. `afterEach` resets the locale to `en`.
  - Test 1: `usersSchema` is parsed with an invalid email (`{ email: 'nope', username: 'a' }`) in English, then in Italian, using the same schema object. It expects the messages to contain `users-form.email-invalid` from the matching dictionary.
  - Test 2: in Italian, `usersPasswordSchema` is parsed with `'short'` and with a 129-character string. It expects `users-form.password-min` and `users-form.password-max` from the Italian dictionary.

## Relationships
- `src/modules/users/schemas.ts`: provides `usersSchema` and `usersPasswordSchema`, the schemas under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which wires the modules into core before the tests run.

## Notes
- It deliberately uses the real vue-i18n instance, not a mocked `t`. A mock would only show that a key was looked up. It would still pass if the message were frozen in the wrong language.
- Assertions use `expect.arrayContaining` against dictionary values, so the tests don't hard-code message text and don't fail if other issues are also reported.
- Resetting to `en` in `afterEach` stops the Italian switch from leaking into other tests.

---
source: src/modules/users/tests/schemas-i18n.spec.ts
generated_at: 2026-12-14T11:14:58.075297+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/schemas-i18n.spec.ts

## Purpose
Vitest spec proving that the users module's Zod schemas and its locale dictionaries agree. Validation messages must follow the active locale and re-resolve at parse time. The general thunked-message mechanism is tested separately in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers only the users module's own schemas and messages, so it sits with the domain.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then waits for `nextTick`, so the locale is active and reactivity has settled.
- `messagesOf(schema, value)`: runs `safeParse` and returns the issue messages, or `[]` if there is no error. The messages come out in whatever locale is active at that moment.
- Test `resolves in English, then in Italian, from the same schema object`: parses `{ email: 'nope', username: 'a' }` with `usersSchema`. It expects the `users-form.email-invalid` message in English, then in Italian after switching locale. Both checks use the same schema instance.
- Test `does the same for the password length bounds`: switches to Italian. It expects `users-form.password-min` for `'short'` and `users-form.password-max` for a 129-character string, both parsed with `usersPasswordSchema`.
- Lifecycle hooks: `beforeAll` calls `wireModulesIntoCore()` and sets the locale to `en`. `afterEach` resets the locale to `en`.

## Relationships
- `src/modules/users/schemas.ts`: supplies `usersSchema` and `usersPasswordSchema`, the units under test.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`, which wires the modules into the core. This registers the users messages with the real i18n instance.

## Notes
- It deliberately uses the real vue-i18n instance and does not mock `t`. A mock would only show that a key was looked up. It would still pass if the message were frozen in the wrong language.
- Expected strings are read from the module's `en.json` and `it.json` locale dictionaries rather than hard-coded.
- `afterEach` resets the locale to English, so tests that switch to Italian don't leak into later ones.
- The assertions use `expect.arrayContaining`, so extra issues alongside the expected message are allowed.

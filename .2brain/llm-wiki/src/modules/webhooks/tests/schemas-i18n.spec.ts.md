---
source: src/modules/webhooks/tests/schemas-i18n.spec.ts
generated_at: 2026-12-14T11:22:12.160032+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/schemas-i18n.spec.ts

## Purpose
Unit test proving that the webhooks module's Zod schema and its locale dictionaries agree: validation messages follow the active locale, re-resolving at parse time. The general mechanism is tested once, with an invented schema, in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers the webhooks-specific part and lives with the domain. It runs against the real vue-i18n instance instead of a mocked `t`, because a mock would still pass if a message were frozen in the wrong language.

## Key elements
- `setLocale(locale)` — calls `loadLocale` from `@/i18n`, then awaits `nextTick()` so reactivity settles.
- `messagesOf(schema, value)` — runs `safeParse` and returns the issue messages, or `[]` if there is no error.
- `describe('webhooks schema messages')` — a suite with `beforeAll` and `afterEach` hooks:
  - `beforeAll` calls `wireModulesIntoCore()` and sets the locale to `en`.
  - `afterEach` resets the locale to `en`.
- Test cases, all against `webhookCreateSchema`:
  - An invalid URL (`'not-a-url'`) gives the English `webhooks-form.url-invalid` message. After switching to `it`, the same schema object gives the Italian one.
  - An `http://` URL gives the English `url-must-be-https` message.
  - An empty `eventTypes` array in Italian gives the Italian `event-types-required` message.
  - An omitted `eventTypes` gives exactly `[enMessages['webhooks-form']['event-types-required']]`, not the parser's default wording.

## Relationships
- `src/modules/webhooks/schemas.ts` — provides `webhookCreateSchema`, the schema under test.
- `tests/support/unit/wire-modules.ts` — provides `wireModulesIntoCore()`, which wires the modules into core before the tests run, so the module's messages are available in the real i18n instance.

## Notes
- Expected strings are read from the module's `en.json` and `it.json` locale dictionaries rather than hardcoded.
- Assertions mostly use `expect.arrayContaining`. Only the unset-`eventTypes` case uses exact equality, to show the parser's own message never appears.
- The `afterEach` reset to `en` keeps tests independent of the order in which they switch to Italian.

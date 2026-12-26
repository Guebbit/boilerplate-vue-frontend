---
source: src/modules/webhooks/tests/schemas-i18n.spec.ts
source_sha256: e06fd3d8eb269f97ab50bd70769b9c00e52a2b90fc8b383aca8a46f6cfc48326
context_sha256: b451354c5a1de9ba084921926b311a137d632890d4d14f70a6d29ba75cded16d
generated_at: 2026-12-24T23:43:40.147318+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/schemas-i18n.spec.ts

## Purpose
Vitest spec showing that the webhooks module's Zod schema and its locale dictionaries agree: validation messages resolve in the active locale at parse time. It uses the real vue-i18n instance, not a mocked `t`. A mock would still pass if a message were frozen in the wrong language. The general mechanism (thunked Zod messages re-resolving at parse time) is proven separately in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers only the webhooks-specific schema and dictionaries.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then awaits `nextTick()` so reactivity settles.
- `messagesOf(schema, value)`: runs `safeParse` and returns the issue messages. It returns `[]` when parsing succeeds.
- `describe('webhooks schema messages')`: `beforeAll` calls `wireModulesIntoCore()` and sets locale `en`. `afterEach` resets the locale to `en`.
- Test cases, all against `webhookCreateSchema`:
  - An invalid URL gives `webhooks-form.url-invalid`, first in English and then in Italian, from the same schema object.
  - An `http://` URL gives `webhooks-form.url-must-be-https`.
  - An empty `eventTypes` array in Italian gives `webhooks-form.event-types-required`.
  - Omitted `eventTypes` yields exactly `[event-types-required]`, never the parser's own wording.

## Relationships
- `src/modules/webhooks/schemas.ts`: provides `webhookCreateSchema`, the schema under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore()`, which wires the modules into core, so the module's locale messages are available.

## Notes
- Expected strings are read from the module's `en.json` and `it.json` locale dictionaries rather than hard-coded.
- Assertions use `expect.arrayContaining` except in the last test, which uses an exact array to check that no other message appears.
- `afterEach` restores `en`, so the locale does not leak between tests.

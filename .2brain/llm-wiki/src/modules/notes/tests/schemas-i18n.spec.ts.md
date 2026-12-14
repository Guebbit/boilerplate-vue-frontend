---
source: src/modules/notes/tests/schemas-i18n.spec.ts
source_sha256: 8d97add0fdcc6db4171c0eb64546244dbbaf0bf0297bb21dcef0d6623aa4af72
context_sha256: d6dc358c811eea854ccc6d03f796bb7fdbc0194851644f584f289779c5a5d46d
generated_at: 2026-12-14T08:24:34.580205+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/schemas-i18n.spec.ts

## Purpose
Domain-level test proving that the notes module's `noteFormSchema` and its locale dictionaries (English and Italian) agree: validation messages follow the active locale. The general mechanism (thunked Zod messages re-resolving at parse time) is tested elsewhere, in `tests/cross-cutting/schemas-i18n.spec.ts`. This file runs against the real vue-i18n instance rather than a mocked `t`, so it fails if a message is frozen in the wrong language.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then awaits `nextTick()` so reactivity settles.
- `messagesForEmptyTitle()`: parses `{ title: '', body: 'A body' }` with `noteFormSchema` and returns the issue messages, or `[]` if parsing succeeded.
- `beforeAll`: calls `wireModulesIntoCore()` and sets the locale to `en`.
- `afterEach`: resets the locale to `en`.
- Test 1: the same schema object yields the `note-form.title-required` message in English, then in Italian after switching locale. It compares against the values in the module's locale dictionaries.
- Test 2: parsing `{}` yields exactly `[title-required, body-required]` (English), not the parser's default wording.

## Relationships
- `src/modules/notes/schemas.ts`: provides `noteFormSchema`, the schema under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore()`, which wires the modules into the core. It is called once in `beforeAll`.

## Notes
- Expected messages are read from the dictionaries, not hardcoded, so the tests check schema-to-dictionary agreement and not specific wording.
- The `afterEach` locale reset keeps tests isolated from each other, because the locale is global state.

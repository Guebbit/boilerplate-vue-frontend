---
source: src/modules/notes/tests/schemas-i18n.spec.ts
source_sha256: 8d97add0fdcc6db4171c0eb64546244dbbaf0bf0297bb21dcef0d6623aa4af72
context_sha256: d6dc358c811eea854ccc6d03f796bb7fdbc0194851644f584f289779c5a5d46d
generated_at: 2026-12-14T10:56:30.423856+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/schemas-i18n.spec.ts

## Purpose
Domain-level test that the notes module's Zod form schema (`noteFormSchema`) and its locale dictionaries agree: validation messages must follow the active locale. The general mechanism (thunked Zod messages re-resolving at parse time) is tested once in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers only the notes-specific schema and dictionaries. It uses the real vue-i18n instance rather than a mock, because a mocked `t` would still pass if the message were frozen in the wrong language.

## Key elements
- `setLocale(locale)`: calls `loadLocale` from `@/i18n`, then awaits `nextTick()` so reactivity settles.
- `messagesForEmptyTitle()`: parses `{ title: '', body: 'A body' }` with `noteFormSchema` and returns the issue messages, or `[]` if there is no error.
- `describe('note schema messages')`:
  - `beforeAll` calls `wireModulesIntoCore()` and sets the locale to `en`. `afterEach` resets the locale to `en`.
  - Test 1: the empty-title message matches the English `note-form.title-required` entry. After switching to `it`, the same schema object yields the Italian entry.
  - Test 2: parsing `{}` yields exactly the English `title-required` and `body-required` messages, in that order. This confirms the schema's own messages are used, not Zod's default wording.

## Relationships
- `src/modules/notes/schemas.ts`: provides `noteFormSchema`, the schema under test.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore()`, which wires the modules into core so the real i18n setup includes the notes dictionaries.

## Notes
- Expected strings come from the module's English and Italian locale dictionaries rather than hard-coded text, so the tests check that the schema and dictionaries are consistent with each other.
- The `afterEach` reset to `en` keeps the locale change in the Italian test from leaking into other tests.

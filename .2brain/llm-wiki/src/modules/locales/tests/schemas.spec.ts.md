---
source: src/modules/locales/tests/schemas.spec.ts
source_sha256: 86ff621560484c6a80b469731010fe9f8a72b7581d65475e404f3014397eaa9f
context_sha256: c2ae9e49bee0ea9624e9067e7c313eee707dfd77ebd7c9404430b34988ac8d33
generated_at: 2026-12-14T10:48:39.156363+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/schemas.spec.ts

## Purpose
Vitest spec for the three Zod schemas in `src/modules/locales/schemas.ts`, which back the locale admin screen. Beyond happy-path parsing, it pins down two things: the BCP 47 tag pattern's case rules, and that every validation message is a thunk, so it resolves in the locale active at parse time rather than at import time. The second matters because this is the screen where the language changes.

## Key elements
- `validLanguage`: a valid create-form payload (`pt-BR` / `Portuguese` / `Português`). Tests override one field at a time.
- `describe('localesLanguageSchema')`: the create-form schema.
  - Accepts `en` and `pt-BR`.
  - Accepts `zh-Hans`, `es-419`, `sr-Latn-RS`, `pt-br`, `PT-BR`, `Pt-BR` and `fil`.
  - Rejects `p`, `abcd`, `pt_BR`, `pt-`, an empty string, and a tag with an over-long subtag (`pt-` plus 33 chars).
  - `direction` defaults to `ltr` and `active` to `true`. The comment says `.default()` is used so the API receives the contract's fallback rather than `undefined`.
  - Explicit values override the defaults.
  - Only two writing directions are accepted (`ttb` is rejected).
  - `name` and `nativeName` must be non-empty and at most 100 characters.
- `describe('localesLanguageEditSchema')`: the edit-form schema.
  - Does not police `tag`: `'not a tag'` parses.
  - Still requires non-empty `name` and `nativeName`.
  - Keeps the same `direction` and `active` defaults.
- `describe('localesEntrySchema')`: accepts a full `{ app, key, value }` entry, and rejects an empty `app`, `key` or `value`.
- `describe('every message is resolved at parse time')`: parses all-empty payloads against `localesLanguageSchema` and `localesEntrySchema`. It asserts that every issue has a non-empty message that does not start with Zod's built-in `Too small`, which is what a missing thunk would leave behind.

## Relationships
- Imports `localesEntrySchema`, `localesLanguageEditSchema` and `localesLanguageSchema` from `../schemas` (`src/modules/locales/schemas.ts`), and is the only thing the file under test is exercised through here.
- The comments reference the API contract (`UpdateLocaleRequest` has no `tag`; `minLength: 1`). They imply the schemas mirror it, but the spec does not import any contract types.

## Notes
- The thunk test asserts the i18n key, not translated text. It relies on the fallback locale returning the key itself when the vocabulary has no entry for it.
- The test never switches locales. The header comment describes parsing either side of a locale switch, but the test only checks that messages are non-empty and are not Zod's default text.
- The edit schema's tag is relaxed because the field is disabled on the edit form and is never sent to the API.

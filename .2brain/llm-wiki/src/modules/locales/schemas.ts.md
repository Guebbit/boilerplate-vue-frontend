---
source: src/modules/locales/schemas.ts
source_sha256: 24b4a19aa74304be6205fcdbaf9d1d759afee8195eb687981feb144f26b8113f
context_sha256: 2dc1adfedfc039515880f59058d3b78fb9254a2dedf98dd506b847f4bdb3ad3a
generated_at: 2026-12-14T10:44:51.521596+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/schemas.ts

## Purpose
Zod validation schemas for the locale admin's forms (language form and entry form). Error messages are thunks (`error: () => translate(...)`), so they are translated at parse time instead of being fixed to the locale active when the schema was created. This matters on this screen because visitors change the app language here.

## Key elements
- **`localesLanguageSchema`**: language form schema, used for **create**.
  - `tag`: required string, with max length and regex taken from the API contract (`createLocaleBodyTagMax`, `createLocaleBodyTagRegExp`). Too-long and bad-pattern values both give `locale-form.tag-invalid`.
  - `name`, `nativeName`: required strings with max lengths from the contract (`createLocaleBodyNameMax`, `createLocaleBodyNativeNameMax`).
  - `direction`: `z.enum(LocaleDirection)`, defaulting to `LocaleDirection.ltr`.
  - `active`: boolean, defaulting to `true`.
- **`localesLanguageEditSchema`**: `localesLanguageSchema.extend({ tag: z.string() })`. Used on edit, where the tag is shown disabled and accepts any string.
- **`localesEntrySchema`**: entry form schema (add only). `app`, `key` and `value` are each required non-empty strings, with `entry-form.*-required` messages.

## Relationships
- `src/modules/locales/components/LanguageFormDialog.vue` and `src/modules/locales/components/EntryFormDialog.vue` are the form dialogs. Per the file's comments, the language dialog swaps between the create and edit schemas, and the entry dialog covers adding only.
- `src/modules/locales/tests/schemas.spec.ts` tests these schemas.
- Imports `translate` from `@/i18n`. Imports the length limits and tag regex from `@api/schemas`, and `LocaleDirection` from `@api`.

## Notes
- `direction` and `active` use `.default()` rather than `.optional()`. This means a missing value resolves to the contract's fallback instead of reaching the API as `undefined`. `CreateLocaleRequest` requires only `tag`, `name` and `nativeName`.
- The edit schema is a separate schema, not a conditionally optional `tag`. Making `tag` optional would leave a required field unchecked on the form that writes it. `tag` is immutable because entries reference it.
- On edit, `name` and `nativeName` stay required. The form sends every field on every save, so relaxing the rules would only move the rejection to a 422 from the API.
- The tag pattern is the API's own, not a hand-written one. The comments say a custom pattern refused `zh-Hans` and `en-GB-oed`, which the API stores.
- The `app` field in the entry form is checked only as non-empty. The API returns a 422 for an unknown app id.

---
source: src/i18n/language-label.ts
source_sha256: 152db50df8a858da1eeae2989c7a715ee2cda08ad079265c76c0dfe484b2bc6c
context_sha256: a8bb1b68b394edbeff9cfbac118b8d71f006f07f280b3e5072806ec4c091410e
generated_at: 2026-12-14T08:06:47.975070+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/language-label.ts

## Purpose
Provides a plain function that produces the display name for a language in a picker option. It was factored out of `AppLanguageSwitcher.vue` so the label logic is a standalone function rather than a component that has to be mounted.

## Key elements
- `Translator` (interface): the minimal `{ t(key): string; te(key): boolean }` shape of vue-i18n that the function needs. A caller can pass its own `useI18n()` result directly, so this file never imports vue-i18n.
- `languageLabel(code, viewingLocale, translator)`: returns the label for a locale tag. It tries these sources in order:
  1. The app's own translation `generic.<code>`, if `translator.te` reports it exists (e.g. "italiano" while reading English).
  2. `localeNativeNames[code]`, the language's name for itself (e.g. "Español").
  3. `Intl.DisplayNames([viewingLocale], { type: 'language' }).of(code)`, a best-effort name in the current viewing language.
  4. The bare `code`, if the `Intl.DisplayNames` lookup throws or returns nothing.

## Relationships
- Imports `localeNativeNames` from `src/i18n/index.ts` (the locale manifest), which is the second step of the fallback chain.

## Notes
- The fallback chain exists for languages the API adds at runtime that have no `generic.<code>` entry in this build.
- It never returns the raw dictionary key.
- The `try/catch` around `Intl.DisplayNames` is deliberate. It throws on a malformed BCP-47 tag or an unsupported engine, and there is no non-throwing way to check for either. The ESLint `no-restricted-syntax` rule is disabled on that line for this reason.
- Step 3 uses `viewingLocale`, so the label reads in the current UI language rather than the language's own.

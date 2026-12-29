---
source: src/i18n/language-label.ts
source_sha256: c3fd1534a5aba701811089869af9bdd3168c2a6043faf1026aea24cddb0b7f84
context_sha256: a8bb1b68b394edbeff9cfbac118b8d71f006f07f280b3e5072806ec4c091410e
generated_at: 2026-12-29T05:50:46.651279+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/language-label.ts

## Purpose
Produces the display name for a language in a picker (e.g. a language switcher). It was factored out of `AppLanguageSwitcher.vue` so the labelling logic is a plain function rather than something that requires mounting a component.

## Key elements
- **`Translator`** (interface): the minimal `{ t, te }` shape from vue-i18n. A caller passes its own `useI18n()` result, so this file never imports vue-i18n.
- **`languageLabel(code, viewingLocale, translator)`**: returns the label for one locale code. It tries these sources in order:
  1. The app's own translation `generic.<code>`, used if `te` says the key exists (e.g. "italiano" while reading English).
  2. `localeNativeNames[code]`, the language's name for itself (e.g. "Español").
  3. `Intl.DisplayNames` in `viewingLocale`, which is best-effort.
  4. The bare `code`, if `Intl.DisplayNames` throws or returns nothing.
- **`languageOptionsFor(viewingLocale, translator)`**: maps `supportedLanguages` to `{ value: code, title: label }` items for a select control.

## Relationships
- Imports `localeNativeNames` and `supportedLanguages` from `src/i18n/index.ts`.
  - `supportedLanguages` holds the languages the API's `GET /locales` reported at boot. A language a deployment adds therefore appears in the options automatically.
  - `localeNativeNames` is the manifest's native-name fallback.
- The module doc names `AppLanguageSwitcher.vue` as the original home of this logic. That component is not among the listed graph neighbors, so how it calls this file is not shown here.

## Notes
- The raw dictionary key is never returned as a label. This matters for languages the API added at runtime that have no `generic.<code>` entry.
- The `try/catch` around `Intl.DisplayNames` is deliberate. A malformed BCP-47 tag or an unsupported engine makes it throw, and there is no non-throwing pre-check. The `no-restricted-syntax` ESLint rule is disabled on that line for this reason.

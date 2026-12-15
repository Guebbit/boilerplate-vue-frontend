---
source: src/i18n/language-label.ts
source_sha256: 152db50df8a858da1eeae2989c7a715ee2cda08ad079265c76c0dfe484b2bc6c
context_sha256: a8bb1b68b394edbeff9cfbac118b8d71f006f07f280b3e5072806ec4c091410e
generated_at: 2026-12-14T09:54:48.823605+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/language-label.ts

## Purpose
Provides a plain function that produces the display name for a language in a picker option. It is factored out so the label logic is a standalone function rather than a component that has to be mounted.

## Key elements
- **`Translator`** (interface): a minimal `{ t, te }` shape (translate and "has key") matching the two vue-i18n primitives needed. A caller passes its own `useI18n()` result straight through, so this file never imports vue-i18n.
- **`languageLabel(code, viewingLocale, translator)`**: returns the label for a locale code. It tries these sources in order:
  1. The app's own translation `generic.<code>`, if `translator.te` says it exists (e.g. "italiano" while reading English).
  2. `localeNativeNames[code]`, the language's name for itself (e.g. "Español"). This covers languages the API added at runtime that this build has no translation for.
  3. `Intl.DisplayNames([viewingLocale], { type: 'language' }).of(code)`, which is best-effort and rendered in the current viewing language.
  4. The bare `code`, if the previous steps give nothing.

## Relationships
- Imports `localeNativeNames` from `src/i18n/index.ts` (the manifest of native language names) as the second-tier fallback.

## Notes
- The raw dictionary key (e.g. `generic.xx`) is never returned.
- `Intl.DisplayNames` is wrapped in `try/catch` because it throws on a malformed BCP-47 tag or an unsupported engine, and no non-throwing pre-check exists. The `catch` returns the bare code. An ESLint `no-restricted-syntax` rule is disabled on that `try` for this reason.
- `viewingLocale` only affects the `Intl.DisplayNames` step. The `t`-based step uses whatever locale the caller's translator is already set to.

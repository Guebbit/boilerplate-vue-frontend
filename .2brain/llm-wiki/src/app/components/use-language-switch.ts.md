---
source: src/app/components/use-language-switch.ts
source_sha256: 1ae9bedf51797c9c3394459a983440e438cf312b51135fe1671a5fad3b628293
context_sha256: cc01e6a5337dd69760a47985b34b12f9319a5c8a5e64e6e445b63f66ec3c7345
generated_at: 2026-12-29T05:49:34.745672+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-language-switch.ts

## Purpose
A Vue composable that handles switching the app's language. It provides the one routing step that performs the switch and the label for each language choice. The language menu in the bar and the language entries in the phone drawer both use it.

## Key elements
- **`useLanguageSwitch()`**: composable to call from `setup`. It returns:
  - `languages`: `supportedLanguages`, re-exported from `@/i18n`.
  - `locale`: the active locale ref from `useI18n()`.
  - `choiceLabel(choice)`: the label of a language code in the active language. It delegates to `languageLabel`, passing `t` and `te` wrappers. `te` is called through the i18n instance so it stays bound.
  - `isDraft`: `isDraftLanguage`, passed through unchanged.
  - `switchLanguage(newLocale)`: re-enters the current route with `params.locale` set to `newLocale`, keeping the other params and the query. If that navigation fails, it falls back to `router.push('/')`. It returns the resulting promise.

## Relationships
- **`src/infrastructure/locale-overrides.ts`**: supplies `isDraftLanguage`. This file uses it to skip persistence for draft languages and also exposes it as `isDraft`.
- **`src/infrastructure/session.ts`**: `sessionCredential()?.persistLocale?.(newLocale)` is called when a non-draft language is chosen.
- **`@/i18n` and `@/i18n/language-label.ts`**: supply `supportedLanguages` and `languageLabel`.
- **`tests/cross-cutting/module-map.spec.ts`**: it is a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- **Routing only.** The switch changes the `:locale` route param. Loading the dictionary and activating the language happen elsewhere, in `localeChoice`, driven by that param. Nothing clears a cache, so a screen whose server text must follow the language has to read it again itself.
- **`persistLocale` is not awaited.** The page must switch before the account endpoint answers, and a failed write must not undo the switch. The call is optional-chained, because this file doesn't know whether anyone is signed in or whether the build has a sign-in module. An ESLint disable covers the floating promise, on the grounds that `persistLocale` never rejects.
- **Drafts are session-only.** A draft language is previewed but never saved as the account's language, since mail and the next sign-in would follow it.

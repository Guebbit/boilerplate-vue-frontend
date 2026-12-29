---
source: src/app/components/use-language-switch.ts
source_sha256: 1ae9bedf51797c9c3394459a983440e438cf312b51135fe1671a5fad3b628293
context_sha256: 113e644abec0c5e08f8df3dca3f6ee30593096114040b37f89c51c3e3ba8bfef
generated_at: 2026-12-29T05:05:27.173987+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-language-switch.ts

## Purpose
A Vue composable that handles switching the app's language. It provides the single routing step that performs the switch and the label for each language choice. The language menu in the bar and the language entries in the phone drawer both use it.

## Key elements
- `useLanguageSwitch()`: composable to call from `setup`. It returns:
  - `languages`: the `supportedLanguages` list from `@/i18n`.
  - `locale`: the active locale ref from `useI18n()`.
  - `choiceLabel(choice)`: the label of a language code in the active language, built with `languageLabel` and the i18n `t` and `te` functions.
  - `isDraft`: re-export of `isDraftLanguage`.
  - `switchLanguage(newLocale)`: re-enters the current route with `params.locale` set to the new locale. It keeps the other params and the query.

## Relationships
- `src/infrastructure/locale-overrides.ts`: supplies `isDraftLanguage`. The composable uses it to skip persisting draft languages, and it exposes it to callers as `isDraft`.
- It also uses `@/i18n` (`supportedLanguages`), `@/i18n/language-label.ts`, `@/infrastructure/session.ts` (`sessionCredential`), and `vue-router` and `vue-i18n`.

## Notes
- Routing only. Loading the dictionary and activating the language happen elsewhere, driven by the `:locale` route param. Nothing here clears a cache, so a screen whose server text must follow the language has to reload it itself.
- `switchLanguage` calls `sessionCredential()?.persistLocale?.(newLocale)` without awaiting it. The page changes language before the account endpoint answers, and a failed save does not undo the switch. The file does not check whether anyone is signed in or whether a persisting module exists.
- Draft languages are previewed for the session only and are never persisted. The code gives the reason: mail and the next sign-in would otherwise follow the draft.
- If the route replace fails, `switchLanguage` falls back to `router.push('/')`, which recalculates the locale.
- `te` is called as `i18n.te(...)` on the instance, so it stays bound to it.

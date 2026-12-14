---
source: src/app/components/use-language-switch.ts
source_sha256: bd2420b62957240b4b5b333912d15ff95086a601646597fee4375f50874659b5
context_sha256: 113e644abec0c5e08f8df3dca3f6ee30593096114040b37f89c51c3e3ba8bfef
generated_at: 2026-12-14T08:02:31.026282+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-language-switch.ts

## Purpose
A Vue composable that handles switching the app's language. It supplies the list of language choices, the active locale, a label for each choice, and a `switchLanguage` action that performs the single routing step. Both the language menu in the bar and the language entries in the phone drawer use it.

## Key elements
- `useLanguageSwitch()` — call from `setup`. Returns `{ languages, locale, choiceLabel, isDraft, switchLanguage }`.
- `languages` — `supportedLanguages`, imported from `@/i18n`.
- `locale` — the active locale ref taken from `useI18n()`.
- `choiceLabel(choice)` — returns a choice's label in the active language via `languageLabel`, passing it `t` and `te` wrappers. `te` is called on the i18n instance so it stays bound.
- `isDraft` — re-exports `isDraftLanguage`, which reports whether a locale is a draft.
- `switchLanguage(newLocale)` — calls `router.replace` on the current route with `params.locale` set to the new code and the existing query kept. If that navigation fails, it falls back to `router.push('/')`. It returns the resulting promise.

## Relationships
- `src/infrastructure/locale-overrides.ts` provides `isDraftLanguage`. `switchLanguage` uses it to decide whether to persist the choice, and the composable also exposes it as `isDraft`.
- It relies on the router's `localeChoice` guard, which reads the `:locale` param. The guard loads the dictionary, activates the language and clears locale-sensitive caches. This file does none of that.

## Notes
- **Routing only, by design.** The composable must not activate the locale itself. The guard decides whether a switch happened by comparing the param with the already-active locale. Switching first would make every switch look like no switch, and stale locale-sensitive data would remain, such as a product title fetched in the previous language.
- **Persistence is fire-and-forget.** The credential's optional `persistLocale` is not awaited, so the page changes language without waiting for the account endpoint, and a failed save does not undo the switch. The file doesn't know whether a user is signed in or whether the build has a sign-in module.
- **Drafts are never persisted.** A draft language is previewed for the session only, so it is not saved as the account language, which would otherwise affect mail and the next sign-in.
- The `no-floating-promises` lint rule is disabled on that line because `persistLocale` never rejects.

---
source: src/app/components/use-language-switch.ts
source_sha256: bd2420b62957240b4b5b333912d15ff95086a601646597fee4375f50874659b5
context_sha256: cc01e6a5337dd69760a47985b34b12f9319a5c8a5e64e6e445b63f66ec3c7345
generated_at: 2026-12-14T09:50:24.927964+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-language-switch.ts

## Purpose
A Vue composable that backs language switching in the app. Both the language menu in the bar and the language entries in the phone drawer use it. It exposes the available languages, the active locale, each choice's label, and a single action that switches language by routing only.

## Key elements
- `useLanguageSwitch()`: the composable. Call it from `setup`. It returns `{ languages, locale, choiceLabel, isDraft, switchLanguage }`.
- `switchLanguage(newLocale)`:
  - If `newLocale` is not a draft language, it calls `sessionCredential()?.persistLocale?.(newLocale)`. This is fire-and-forget (`void`), so it is not awaited.
  - It then runs `router.replace` with the current route params and query and the new `locale` param.
  - If the navigation fails, it falls back to `router.push('/')`.
- `choiceLabel(choice)`: returns the label of a language code in the active locale. It calls `languageLabel(choice, locale.value, { t, te })`, where `te` is read from the `useI18n()` instance.
- `languages`: re-exports `supportedLanguages` from `@/i18n`.
- `locale`: the reactive active locale from `useI18n()`.
- `isDraft`: re-exports `isDraftLanguage`.

## Relationships
- `src/infrastructure/locale-overrides.ts`: provides `isDraftLanguage`. It is used to skip persisting draft languages and is also exposed to callers as `isDraft`.
- `tests/cross-cutting/module-map.spec.ts`: no direct interaction is visible in this file. It is related only through the dependency graph.

## Notes
- **Routing only, by design.** The function must not activate the language itself. `localeChoice` (not in this file) loads the dictionary, activates the language and clears locale-sensitive module caches from the `:locale` route param. The guard detects a switch by comparing that param to the already-active locale. Switching first would make every switch look like a no-op, and pages would keep content fetched in the old language.
- **Persistence is not awaited**, so the page changes language before the account endpoint responds, and a failed write does not undo the switch. This file does not know whether anyone is signed in or whether the build has a sign-in module. `persistLocale` is optional and is skipped if absent.
- **Draft languages** are previewed for the current session only and never saved to the account. Mail and the next sign-in would otherwise follow the draft language.

---
source: tests/unit/i18n/pseudo.spec.ts
generated_at: 2026-12-14T09:01:23.489765+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest suite for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. It checks what the pseudo-localization hook does to plain, `{named}`, plural, `@:link` and `<i18n-t>` messages, what it leaves alone, and that the locale never becomes a user-selectable language.

## Key elements
- `ENGLISH` — small fixture dictionary with one message per shape: `greet` (named), `apples` (plural), `seeGreet` (`@:greet` link), `rich` (for `<i18n-t>` with a `{link}` slot), `plain`.
- `beforeEach` — records `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then `changeLanguage(PSEUDO_LOCALE)`.
- `afterEach` — switches back to `en`, restores `loadedLanguages` to its prior contents, and clears the post-translation handler with `setPostTranslationHandler(null)`.
- `pseudo(english)` — helper computing the expected output: `⟦` + `pseudoLocalizeString(english, { strategy: 'accented' })` + `⟧`, applied to the fully resolved English text.
- `describe('en-XA: t()')` — tests:
  - plain text is bracketed and accented;
  - named placeholders are filled and wrapped once;
  - the correct plural branch is rendered with one bracket pair;
  - a `@:link` is resolved before wrapping;
  - `te()` is true for known keys and false for unknown ones.
- `describe('en-XA: <i18n-t>')` — mounts a component with a slotted `<b>docs</b>`. The text starts with `⟦` and ends with `⟧`, the surrounding text is accented, and the slot content is unchanged.
- `describe('en-XA: what it leaves alone')` — under `en`, `t('generic.search')` is still `'Search'`. A component using `useI18n({ useScope: 'local' })` renders its own `Hello` untouched.
- `describe('en-XA: who can pick it')` — `PSEUDO_LOCALE` is in `loadedLanguages` but not in `supportedLanguages`.

## Relationships
- The dependency graph lists no neighbors for this file.
- In the source it imports `changeLanguage`, `i18n`, `loadedLanguages` and `supportedLanguages` from `@/i18n`.
- It also imports `PSEUDO_LOCALE` and `installPseudoLocale` from `@/i18n/pseudo.ts`, the code under test.
- It uses `pseudo-localization` (`pseudoLocalizeString`) to compute expected values, plus `@vue/test-utils` and `vue`/`vue-i18n` for component mounting.

## Notes
- The tests mutate global app state (`loadedLanguages`, the post-translation handler, the active language). The hooks restore it, so keep that cleanup intact when adding tests.
- Expected values are built from the finished English text, so the whole resolved message gets exactly one bracket pair.
- The local-scope test shows that component-local messages are not pseudo-localized.

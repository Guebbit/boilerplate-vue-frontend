---
source: tests/unit/i18n/pseudo.spec.ts
generated_at: 2026-12-19T06:35:58.506773+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest suite for the pseudo-locale `en-XA`, exercised against the app's real vue-i18n instance. It checks what the pseudo-localization hook does to plain messages, `{named}` placeholders, `|` plurals, `@:link` references and `<i18n-t>` components. It also checks what the hook leaves alone, and that `en-XA` is never offered as a selectable language.

## Key elements
- **`ENGLISH`**: a small test dictionary with one message per shape: `greet` (named), `apples` (plural), `seeGreet` (`@:greet` link), `rich` (slot, for `<i18n-t>`) and `plain`.
- **`beforeEach`**: saves a copy of `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then `changeLanguage(PSEUDO_LOCALE)`.
- **`afterEach`**: switches back to `en`, restores `loadedLanguages` to the saved copy, and clears the post-translation handler with `i18n.global.setPostTranslationHandler(null)`.
- **`pseudo(english)`**: helper that builds the expected output. It runs the `pseudo-localization` library's `accented` strategy over the finished English text and wraps the result in one `⟦…⟧` pair.
- **`en-XA: t()`** tests:
  - A plain message is accented and bracketed.
  - `{name}` is filled in before accenting, so no placeholder is left.
  - A plural renders the correct branch.
  - An `@:link` renders as the resolved host message.
  - `te()` returns true for known keys and false for unknown ones.
- **`en-XA: <i18n-t>`**: mounts a component with a `#link` slot. The text starts with `⟦` and ends with `⟧`, and the surrounding text is accented. The slot content (`<b>docs</b>`) is left untouched.
- **`en-XA: what it leaves alone`**: under `en`, `generic.search` still returns `Search`. A component using `useI18n({ useScope: 'local' })` still renders `Hello`.
- **`en-XA: who can pick it`**: `PSEUDO_LOCALE` is in `loadedLanguages` but not in `supportedLanguages`.

## Relationships
This file has no dependency-graph neighbors. Outside the graph, it imports `changeLanguage`, `i18n`, `loadedLanguages` and `supportedLanguages` from `@/i18n`, and `PSEUDO_LOCALE` and `installPseudoLocale` from `@/i18n/pseudo.ts`, which is the module under test. It also uses `pseudoLocalizeString` from `pseudo-localization` to compute expected values, plus `mount` from `@vue/test-utils` and `useI18n` from `vue-i18n` for the component tests.

## Notes
- Tests mutate global i18n state. The `afterEach` restores the language, the loaded-languages list and the post-translation handler so other suites see the app as it was.
- Each message is expected to get exactly one bracket pair around the whole resolved text, not around individual fragments or placeholders.
- Components with a local i18n scope are not pseudo-localized, even when they define their own `en-XA` messages.

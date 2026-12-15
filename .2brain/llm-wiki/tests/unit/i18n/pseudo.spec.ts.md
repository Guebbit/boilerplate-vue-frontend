---
source: tests/unit/i18n/pseudo.spec.ts
generated_at: 2026-12-14T12:16:11.854727+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest suite for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. It checks how the locale transforms plain, `{named}`, plural, `@:link` and `<i18n-t>` messages. It also checks what the locale leaves alone, and that it never becomes a language a visitor can pick.

## Key elements
- `ENGLISH`: a small test dictionary with one message of each shape: `greet` (named), `apples` (plural), `seeGreet` (link), `rich` (slot) and `plain`.
- `beforeEach`: records `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then switches to `PSEUDO_LOCALE`.
- `afterEach`: switches back to `en`, restores `loadedLanguages` to its prior contents, and clears the post-translation handler with `i18n.global.setPostTranslationHandler(null)`.
- `pseudo(english)`: helper that builds the expected output. It runs `pseudoLocalizeString` with the `accented` strategy over the finished English text and wraps the result in one `⟦ ⟧` pair.
- Test groups:
  - **`t()`**:
    - Plain, named, plural and link messages each produce a single bracket pair around accented, fully resolved text.
    - `te()` returns true for known keys and false for unknown ones under `en-XA`.
  - **`<i18n-t>`**:
    - The text around a slot is accented, with `⟦` first and `⟧` last.
    - The slot content (`<b>docs</b>`) is left untouched.
  - **Left alone**:
    - Under `en`, `generic.search` still returns `Search`.
    - A component using `useI18n({ useScope: 'local' })` still renders plain `Hello`.
  - **Who can pick it**: `loadedLanguages` contains `PSEUDO_LOCALE`, but `supportedLanguages` does not.

## Relationships
The dependency graph lists no neighbors for this file. From its imports, it relies on these modules:
- `@/i18n`: `changeLanguage`, `i18n`, `loadedLanguages`, `supportedLanguages`.
- `@/i18n/pseudo.ts`: `PSEUDO_LOCALE` and `installPseudoLocale`, the code under test.
- `pseudo-localization`: `pseudoLocalizeString`, used to compute expected values.
- `vue-i18n`, `@vue/test-utils` and `vue`: used to mount test components.

## Notes
- The tests mutate global i18n state (current language, `loadedLanguages`, the post-translation handler). The hooks restore it so other specs see the app-wide state as it was.
- Expected values come from the same library the hook uses, so the tests assert the wrapping and the order of operations, not hard-coded accented strings.
- Local-scope components are not pseudo-localized, even if they define an `en-XA` message.

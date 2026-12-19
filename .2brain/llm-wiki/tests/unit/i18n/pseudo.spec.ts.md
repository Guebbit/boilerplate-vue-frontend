---
source: tests/unit/i18n/pseudo.spec.ts
generated_at: 2026-12-19T04:39:28.968414+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest unit tests for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. They check what the pseudo-localization hook does to plain, `{named}`, plural, `@:link` and `<i18n-t>` messages, what it leaves untouched, and that the pseudo-locale is never offered as a selectable language.

## Key elements
- **`ENGLISH`**: A small fixture dictionary with one message of each shape: `greet` (named), `apples` (plural), `seeGreet` (`@:greet` link), `rich` (for `<i18n-t>` with a `{link}` slot) and `plain`.
- **`beforeEach` / `afterEach`**:
  - `beforeEach` snapshots `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then `changeLanguage(PSEUDO_LOCALE)`.
  - `afterEach` switches back to `'en'`, restores `loadedLanguages` to the snapshot, and clears the post-translation handler with `i18n.global.setPostTranslationHandler(null)`.
- **`pseudo(english)`**: Helper that computes the expected output. It applies `pseudoLocalizeString` with the `'accented'` strategy to the finished English text and wraps the result in one `⟦…⟧` pair.
- **`en-XA: t()`**:
  - A plain message is accented and bracketed.
  - `{named}` values are filled in before accenting.
  - The correct plural branch is rendered.
  - A `@:link` is resolved to its host message.
  - Each of these gets a single bracket pair.
  - `te()` returns true for known keys under `en-XA` and false for unknown ones.
- **`en-XA: <i18n-t>`**: Mounts a component with a slot. The text is accented, it starts with `⟦` and ends with `⟧`, and the original English is gone. The slot content (`<b>docs</b>`) is left as the caller wrote it.
- **`en-XA: what it leaves alone`**: Under `en`, `t('generic.search')` is still `'Search'`. A component using `useI18n({ useScope: 'local' })` renders its own `'Hello'` and is not pseudo-localized.
- **`en-XA: who can pick it`**: `PSEUDO_LOCALE` is in `loadedLanguages` but not in `supportedLanguages`.

## Relationships
This file has no graph neighbors. Its only interactions are through imports:
- Imports `i18n`, `changeLanguage`, `loadedLanguages` and `supportedLanguages` from `@/i18n`, and uses the global instance directly.
- Imports `PSEUDO_LOCALE` and `installPseudoLocale` from `@/i18n/pseudo.ts`, which is the module under test.
- Uses `pseudoLocalizeString` from the `pseudo-localization` package to build expected values.
- Uses `mount` from `@vue/test-utils` and `useI18n` from `vue-i18n` for the component tests.

## Notes
- The tests change global state: the active language, `loadedLanguages` and the post-translation handler. `afterEach` resets all three, so keep that cleanup when adding tests.
- Expected values are built from the final resolved English text. That is why the tests assert exactly one bracket pair, with no placeholders or link markers left over.
- Locally scoped i18n components are deliberately outside the hook's reach, even if they define an `en-XA` message.

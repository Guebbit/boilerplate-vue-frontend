---
source: tests/unit/i18n/pseudo.spec.ts
generated_at: 2026-12-15T05:30:42.811892+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest spec for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. It checks how the pseudo-locale transforms plain, `{named}`, plural (`|`), `@:link` and `<i18n-t>` messages. It also checks what the pseudo-locale leaves alone, and that `en-XA` never appears among the languages a visitor can pick.

## Key elements
- `ENGLISH`: a small test dictionary with one message per shape: `greet`, `apples`, `seeGreet`, `rich` and `plain`.
- `beforeEach`: saves a copy of `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then switches to `PSEUDO_LOCALE` with `changeLanguage`.
- `afterEach`: switches back to `'en'`, restores `loadedLanguages` to its saved contents, and clears the post-translation handler with `i18n.global.setPostTranslationHandler(null)`.
- `pseudo(english)`: the expected-output helper. It runs `pseudoLocalizeString` with the `'accented'` strategy over the finished English text and wraps the result in a single `⟦…⟧` pair.
- `describe('en-XA: t()')`: checks the following:
  - A plain message is accented and bracketed.
  - `{named}` values are filled in before accenting.
  - The correct plural branch is rendered.
  - A `@:link` resolves to the host message.
  - Each case gets exactly one bracket pair.
  - `te()` returns true for known keys and false for unknown ones.
- `describe('en-XA: <i18n-t>')`: mounts a component with a slot. The surrounding text is accented and the brackets sit first and last. The slot content (`<b>docs</b>`) is left unchanged.
- `describe('en-XA: what it leaves alone')`: checks that:
  - Under `en`, `generic.search` still renders `Search`.
  - A component using `useI18n({ useScope: 'local' })` renders plain `Hello`.
- `describe('en-XA: who can pick it')`: checks that `loadedLanguages` contains `PSEUDO_LOCALE` and `supportedLanguages` does not.

## Relationships
The dependency graph lists no neighbors, so there are no graph-level interactions to report. From its imports, the file uses:
- `@/i18n`: `i18n`, `changeLanguage`, `loadedLanguages` and `supportedLanguages`.
- The pseudo-locale module imported as `@/i18n/pseudo.ts`: `PSEUDO_LOCALE` and `installPseudoLocale`, the code under test.
- The `pseudo-localization` library: `pseudoLocalizeString` supplies the expected output.
- `vue-i18n`, `@vue/test-utils` and `vue`: used to mount components.

## Notes
- The tests mutate global i18n state, so `afterEach` restores the language, `loadedLanguages` and the post-translation handler. Keep that cleanup when adding tests.
- The brackets wrap the whole resolved text once, not each fragment. This applies to placeholders, plurals and links.
- `pseudo()` only works if the text passed in is the finished English (placeholders filled, link and plural resolved).

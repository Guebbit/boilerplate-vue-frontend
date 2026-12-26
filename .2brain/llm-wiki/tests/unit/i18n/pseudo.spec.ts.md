---
source: tests/unit/i18n/pseudo.spec.ts
source_sha256: ca623811f91f046ebbf7caced7f0a81c647e7a620493a1a54f3419584d0f9ceb
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:52:50.697904+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest suite for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. It checks what the pseudo-localization hook does to plain, `{named}`, plural, `@:link` and `<i18n-t>` messages, what it leaves alone, and that `en-XA` is never offered as a selectable language.

## Key elements
- `ENGLISH`: a small fixture dictionary covering each message shape: `greet` (named), `apples` (plural), `seeGreet` (`@:greet` link), `rich` (slot for `<i18n-t>`) and `plain`.
- `beforeEach`: records a copy of `loadedLanguages`, calls `installPseudoLocale(ENGLISH)`, then switches to `PSEUDO_LOCALE` with `changeLanguage`.
- `afterEach`: switches back to `en`, restores `loadedLanguages` to its saved contents, and clears the post-translation handler with `i18n.global.setPostTranslationHandler(null)`.
- `pseudo(english)`: the expected-output helper. It runs `pseudoLocalizeString` with the `accented` strategy over the finished English text and wraps the result in a single `⟦…⟧` pair.
- `describe('en-XA: t()')`: asserts that `t()` returns the expected string for plain, named, plural and `@:link` messages. Each result has one bracket pair and no placeholder left. `te()` is true for known keys and false for unknown ones.
- `describe('en-XA: <i18n-t>')`: mounts a component with a slot. The text starts with `⟦`, ends with `⟧`, and no longer contains the plain "Read the". The slotted `<b>docs</b>` is left unchanged.
- `describe('en-XA: what it leaves alone')`: checks that `en` is unaffected (`generic.search` is still `Search`). It also checks that a component using `useI18n({ useScope: 'local' })` still renders `Hello`.
- `describe('en-XA: who can pick it')`: checks that `loadedLanguages` contains `PSEUDO_LOCALE` and `supportedLanguages` does not.

## Relationships
- The dependency graph lists no neighbors for this file.
- Imports `changeLanguage`, `i18n`, `loadedLanguages` and `supportedLanguages` from `@/i18n`.
- Imports `PSEUDO_LOCALE` and `installPseudoLocale` from `@/i18n/pseudo.ts`, which is the code under test.
- Uses the external `pseudo-localization` library (`pseudoLocalizeString`) to compute expected values.
- Uses `@vue/test-utils` `mount` and `vue-i18n`'s `useI18n`.

## Notes
- The tests change global state: the active language, `loadedLanguages` and the post-translation handler. `afterEach` restores all three so other suites are not affected.
- The expected output is one bracket pair around the whole resolved text. Placeholders, plurals and links are resolved first, so the hook runs on the finished string.
- Slot content in `<i18n-t>` and local-scope i18n components are deliberately outside the pseudo-localization.

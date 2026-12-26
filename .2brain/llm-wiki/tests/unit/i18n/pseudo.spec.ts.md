---
source: tests/unit/i18n/pseudo.spec.ts
source_sha256: ca623811f91f046ebbf7caced7f0a81c647e7a620493a1a54f3419584d0f9ceb
context_sha256: 4feb28dd3f791d871673d717a1076e76085e8d47417389251846fa765c49bbe3
generated_at: 2026-12-24T23:27:59.844517+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/pseudo.spec.ts

## Purpose
Vitest suite for the `en-XA` pseudo-locale, run against the app's real vue-i18n instance. It checks what the pseudo-localization hook does to plain, `{named}`, plural, `@:link` and `<i18n-t>` messages, what it leaves alone, and that `en-XA` never becomes a language a visitor can pick.

## Key elements
- **`ENGLISH`**: a small fixture dictionary (`greet`, `apples`, `seeGreet`, `rich`, `plain`), one message per shape under test.
- **`beforeEach` / `afterEach`**: setup calls `installPseudoLocale(ENGLISH)` and then `changeLanguage(PSEUDO_LOCALE)`. Teardown switches back to `'en'`, restores `loadedLanguages` to its snapshot, and clears the handler with `i18n.global.setPostTranslationHandler(null)`.
- **`pseudo(english)`**: the expected-output helper. It wraps `pseudoLocalizeString(english, { strategy: 'accented' })` in a single `⟦ … ⟧` pair.
- **`en-XA: t()`**: checks that:
  - `t()` accents text and adds one bracket pair;
  - `{named}` values are filled in before accenting;
  - the correct plural branch is rendered;
  - `@:link` is resolved to the host message;
  - `te()` returns true for known keys and false for unknown ones.
- **`en-XA: <i18n-t>`**: mounts a component with a slot. It expects the text to start with `⟦` and end with `⟧`, the surrounding text to be accented, and the slot content (`<b>docs</b>`) to stay unchanged.
- **`en-XA: what it leaves alone`**: checks that locale `en` still returns `'Search'` for `generic.search`. It also checks that a component using `useI18n({ useScope: 'local' })` renders plain `'Hello'`.
- **`en-XA: who can pick it`**: asserts `PSEUDO_LOCALE` is in `loadedLanguages` but not in `supportedLanguages`.

## Relationships
- Imports `changeLanguage`, `i18n`, `loadedLanguages` and `supportedLanguages` from `@/i18n`, and `PSEUDO_LOCALE` and `installPseudoLocale` from `@/i18n/pseudo.ts`. These are the code under test.
- Uses the `pseudo-localization` library to compute expected output.
- `scripts/audit/ui-guidelines/register.yaml` is the only graph neighbor. The file's content shows no direct reference to it.

## Notes
- The suite mutates app-wide state (`loadedLanguages`, the post-translation handler). The hooks restore it, so tests stay isolated.
- The bracket pair wraps the whole resolved message, not each fragment. In `<i18n-t>` the brackets go first and last, and slot content is not rewritten.
- Local-scope components are deliberately not pseudo-localized.

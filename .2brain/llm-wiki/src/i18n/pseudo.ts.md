---
source: src/i18n/pseudo.ts
source_sha256: 40b6a54e8842381729a6e6008dd6ae6d751d536e72a0a75894e14f8116565f57
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:55:01.949994+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/pseudo.ts

## Purpose
Defines the pseudo-locale `en-XA`, which renders English as accented, longer-looking text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It works on the output side, through vue-i18n's post-translation hook, so no message syntax is parsed here. It is meant for development and testing only.

## Key elements
- `PSEUDO_LOCALE` — the tag `'en-XA'`, a private-use region that both the browser and the API accept.
- `installPseudoLocale(english)` — the only function this file exports. It registers `en-XA` through `updateLocale` with a copy of the English dictionary, then installs `pseudoLocalize` with `i18n.global.setPostTranslationHandler`. It returns a promise.
- `pseudoLocalize` (internal) — the post-translation hook.
  - Under any locale other than `en-XA`, it returns its input unchanged.
  - For a string, it accents the text with `pseudoLocalizeString` (`accented` strategy) and wraps it in `⟦ ⟧`.
  - For `<i18n-t>` pieces (VNodes), it accents the text nodes and puts a text node holding each bracket first and last.
- `isRendered` (internal) — a type guard that is true when every piece is a VNode or an array (a slot's output).
- `accentNode` (internal) — accents a VNode only if it is a `Text` node with string children. Any other node passes through.
- `OPEN` and `CLOSE` (internal) — the `⟦` and `⟧` bracket characters.
- `PostTranslationHandler` and `Translated` (internal types) — derived from the type of `i18n.global.getPostTranslationHandler`.

## Relationships
- Imports `i18n`, `updateLocale` and `TranslationDictionaries` from `@/i18n`. It reads the global composer's current locale and registers the new locale and hook there.
- Uses `pseudo-localization` for the accenting and `vue` for `Text`, `createTextVNode` and `isVNode`.
- The caller loads it under a build-time flag and passes in the English dictionary. That caller is not part of the graph given here.

## Notes
- The locale is deliberately not in `supportedLanguages`. The backend accepts the tag, so a language switcher that listed it would let a tester save it to their account.
- It must be installed once, before the first navigation. The router guard sends an unregistered tag to the default language.
- `english` is passed as a copy and not a reference to the running `en`. `te()` only checks the active locale, and five call sites branch on it.
- The following are intentionally not bracketed:
  - Vuetify's own strings.
  - Finished text sent by the backend (`detail`, error `message`).
  - Components with a local-scope composer (`useScope: 'local'`), which never see the global hook.
  - `@:` linked messages, which come out as a single pair of brackets belonging to the host message.
- Named placeholders, `|` plurals and `@:` links are already resolved by the time the hook runs.
- The module's own doc comment points to `docs/understand/i18n.md#the-pseudo-locale` for more detail.

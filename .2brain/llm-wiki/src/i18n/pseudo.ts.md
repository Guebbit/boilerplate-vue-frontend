---
source: src/i18n/pseudo.ts
source_sha256: 40b6a54e8842381729a6e6008dd6ae6d751d536e72a0a75894e14f8116565f57
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:07:00.807663+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/pseudo.ts

## Purpose
Defines the pseudo-locale `en-XA`, a test-only locale that renders English as accented, longer text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It rewrites vue-i18n's output after translation, so message syntax (`{named}`, `|` plurals, `@:links`) is already resolved.

## Key elements
- `PSEUDO_LOCALE` — the tag `'en-XA'`, a private-use region accepted by both the browser and the API.
- `installPseudoLocale(english)` — registers `en-XA` through `updateLocale` with a copy of the English dictionary, then installs the post-translation hook with `i18n.global.setPostTranslationHandler`. It returns a promise.
- `pseudoLocalize` (internal) — the post-translation hook. Under any locale other than `en-XA` it returns its input unchanged. For a string, it accents the text with `pseudoLocalizeString` (`accented` strategy) and wraps it in `⟦ ⟧`. For an array of rendered nodes from `<i18n-t>`, it accents the text nodes and adds a bracket text node at the start and at the end.
- `isRendered` (internal) — type guard that accepts arrays whose items are all VNodes or arrays (slot output).
- `accentNode` (internal) — accents a VNode only if it is a string-children `Text` node. Any other node passes through unchanged.
- `PostTranslationHandler` and `Translated` — types derived from the `i18n` instance rather than imported.

## Relationships
- The graph lists no neighbors for this file. In the file itself, it imports `i18n`, `updateLocale` and the `TranslationDictionaries` type from `@/i18n`, and uses `pseudo-localization` for the accenting and `vue` for `Text`, `createTextVNode` and `isVNode`.
- The caller (not shown) loads this file under a build-time flag and must call `installPseudoLocale` once, before the first navigation. The router guard sends an unregistered tag to the default language.

## Notes
- It is never in a production bundle and never in `supportedLanguages`. The backend accepts the tag, so listing it in a switcher would let a tester save it to their account.
- `english` should be a copy of the English dictionary (bundled text plus backend overrides), not a reference to the running `en`. `te()` checks only the active locale, and five call sites branch on it.
- Deliberately not bracketed:
  - Vuetify's own strings.
  - Finished text from the backend (`detail`, error `message`).
  - Components using a local-scope composer (`useScope: 'local'`), which never see the global hook.
  - `@:` linked messages, which come out as the one pair of brackets of their host.
- Slot-rendered non-text nodes within `<i18n-t>` are left as they are.
- Further documentation is referenced in the file's header as `docs/understand/i18n.md#the-pseudo-locale`.

---
source: tests/unit/i18n/language-label.spec.ts
generated_at: 2026-12-15T05:30:29.286080+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. The tests guard against a regression where a language added by the API at runtime, with no `generic.<code>` translation in this build, was shown as the raw dictionary key (e.g. `generic.es`).

## Key elements
- `describe('languageLabel')` holds five cases, one per step of the fallback chain:
  1. **Own translation.** If `te` reports the `generic.<code>` key exists, the result is the value returned by `t` (e.g. `'italiano'`).
  2. **Manifest native name.** If there is no translation and `localeNativeNames[code]` is set (e.g. `es` → `'Español'`), that name is returned.
  3. **`Intl.DisplayNames`.** If there is no native name either, the label comes from `Intl.DisplayNames` in the current viewing language and must not equal the raw key.
  4. **Viewing language.** The `Intl.DisplayNames` label is computed in the current viewing language (`'it'` in the test), not the language being labelled.
  5. **Bare code.** If `Intl.DisplayNames` finds nothing (`'made-up-code'`, with `t` returning `''`), the code itself is returned.
- `afterEach` deletes `localeNativeNames.es`, so the mutation made in case 2 does not leak into later cases.

## Relationships
This file has no graph neighbors. Its only dependencies are imports:
- `languageLabel` from `@/i18n/language-label.ts`, the function under test. It is called as `languageLabel(code, currentLang, { te, t })`, with `te` and `t` stubbed as plain functions.
- `localeNativeNames` from `@/i18n`, a mutable map of native names that the tests set and clear directly.

## Notes
- The tests mutate the shared `localeNativeNames` object rather than mocking it. Case 3 depends on `es` being absent from it, which the `afterEach` cleanup ensures.
- The `Intl.DisplayNames` assertions compare against the runtime's own output instead of hard-coded strings, so they don't depend on a specific ICU data version.

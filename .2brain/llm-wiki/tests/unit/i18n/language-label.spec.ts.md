---
source: tests/unit/i18n/language-label.spec.ts
source_sha256: aee03bebddf801056f31f5eb7b859f334fa264a23cd8eecffd500e02ced860a8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:27:47.428052+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. It guards against a regression where a language the API added at runtime, with no `generic.<code>` translation in this build, was rendered as the raw dictionary key.

## Key elements
- **`describe('languageLabel')`** holds five cases covering the fallback chain, in order:
  1. If the app has its own translation (`te(key)` is true for `generic.it`), it uses the result of `t()`.
  2. Otherwise it uses the manifest's native name from `localeNativeNames` (the test sets `localeNativeNames.es = 'Español'`).
  3. Otherwise it uses `Intl.DisplayNames` for the language.
  4. That `Intl.DisplayNames` lookup uses the current viewing language, not the language being labelled. For example, labelling `es` while viewing `it` gives the Italian name for Spanish.
  5. If nothing resolves (`'made-up-code'` with `t` returning `''`), it returns the bare code.
- **`afterEach`** deletes `localeNativeNames.es`, so the mutation in case 2 doesn't leak into other tests.
- **Call signature used:** `languageLabel(code, currentLang, { te, t })`. `te` and `t` are stubbed in place of a real i18n instance.

## Relationships
This file has no graph neighbors. It imports `languageLabel` (the unit under test) from `@/i18n/language-label.ts` and `localeNativeNames` from `@/i18n`, which it mutates directly to simulate the manifest.

## Notes
- The expected `Intl.DisplayNames` values are computed in the test rather than hard-coded, so the tests don't depend on a particular ICU output.
- The `Intl.DisplayNames` test relies on `localeNativeNames.es` being unset, which the `afterEach` cleanup ensures.

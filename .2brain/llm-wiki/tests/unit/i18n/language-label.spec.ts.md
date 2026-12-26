---
source: tests/unit/i18n/language-label.spec.ts
source_sha256: aee03bebddf801056f31f5eb7b859f334fa264a23cd8eecffd500e02ced860a8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:52:25.855422+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. The tests guard against a regression where a language the API added at runtime, with no `generic.<code>` translation in this build, was rendered as the raw dictionary key.

## Key elements
- **`describe('languageLabel')`** covers the fallback chain, in this order:
  1. Uses the app's own translation when `te` reports `generic.<code>` exists (`t` is used for the result, e.g. `'italiano'`).
  2. Otherwise uses the manifest's native name from `localeNativeNames` (e.g. `es` → `'Español'`).
  3. Otherwise uses `Intl.DisplayNames` in the current viewing language.
  4. Otherwise returns the bare code, such as `'made-up-code'`.
- **Viewing-language test:** the label is read in the current viewing language (the second argument), not in the language being labelled. For example, `es` viewed in `it` matches `new Intl.DisplayNames(['it'], …).of('es')`.
- **`afterEach`:** deletes `localeNativeNames.es` so the mutation made by the native-name test doesn't leak into other tests.

## Relationships
- This file has no graph neighbors; it is self-contained within the dependency graph.
- It imports `languageLabel` from `@/i18n/language-label.ts`, the unit under test, and `localeNativeNames` from `@/i18n`. The tests mutate `localeNativeNames` directly to simulate a manifest-provided native name.
- `languageLabel` is called as `languageLabel(code, currentLang, { te, t })`. The tests pass stub `te` and `t` functions in place of a real i18n instance.

## Notes
- The `Intl.DisplayNames` tests compare against `Intl.DisplayNames` output computed in the test, so they don't hardcode locale strings. They depend on the runtime's ICU data.
- The "bare code" case relies on `t` returning `''` and on `Intl.DisplayNames` finding nothing for `'made-up-code'`.

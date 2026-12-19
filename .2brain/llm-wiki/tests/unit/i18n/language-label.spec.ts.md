---
source: tests/unit/i18n/language-label.spec.ts
generated_at: 2026-12-19T06:35:34.376995+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. It guards against a regression where a language added by the API at runtime, with no `generic.<code>` translation in this build, was shown as the raw dictionary key.

## Key elements
- **`describe('languageLabel')`** is the only suite. It calls `languageLabel(code, currentLang, { te, t })`, where `te` and `t` are stubbed translation helpers.
- **`afterEach`** deletes `localeNativeNames.es`, so manifest state set in one test doesn't leak into the next.
- **Test cases**, which together show the fallback order:
  1. If `te` reports a `generic.<code>` key, the result is the translated name from `t`.
  2. Otherwise, if `localeNativeNames[code]` exists (the manifest's native name), that name is used. The test sets `localeNativeNames.es = 'Español'`.
  3. Otherwise, it uses `Intl.DisplayNames` with `type: 'language'`. The result must not be the raw `generic.es` key.
  4. `Intl.DisplayNames` is built with the current viewing language (`'it'`), not the language being labelled.
  5. If nothing resolves (`made-up-code`, `t` returns `''`), it returns the bare code.

## Relationships
This file has no graph neighbors. Its only dependencies are imports:
- `languageLabel` from `@/i18n/language-label.ts`, the code under test.
- `localeNativeNames` from `@/i18n`. The tests mutate this object directly to simulate the manifest's native names.
- `vitest` (`describe`, `it`, `expect`, `afterEach`).

## Notes
- The tests mutate the shared `localeNativeNames` object and rely on `afterEach` to clean up. This only covers the `es` key.
- The `Intl.DisplayNames` tests compare against a freshly built `Intl.DisplayNames` instead of a hardcoded string, so they don't depend on a particular ICU data output.

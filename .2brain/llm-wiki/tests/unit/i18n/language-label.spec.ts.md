---
source: tests/unit/i18n/language-label.spec.ts
generated_at: 2026-12-14T09:00:58.237192+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language option in the switcher. The tests guard against a regression where a language added by the API at runtime, with no `generic.<code>` translation in this build, was rendered as the raw dictionary key.

## Key elements
- `describe('languageLabel')`: the single suite. It covers the fallback chain in this order:
  1. The app's own translation. When `te` reports that `generic.<code>` exists, the result is `t()`'s output (e.g. `'italiano'`).
  2. The manifest's native name from `localeNativeNames`.
  3. `Intl.DisplayNames` for the code, rendered in the current viewing language.
  4. The bare code, if `Intl.DisplayNames` finds nothing (e.g. `'made-up-code'`).
- `afterEach`: deletes `localeNativeNames.es` so the mutation made by the manifest test doesn't leak into other tests.
- Stubbed `te`/`t` functions are passed as the third argument, so no real i18n instance is needed.

## Relationships
The file has no graph neighbors. It imports two modules, but neither is tracked as a dependency-graph neighbor:
- `languageLabel` from `@/i18n/language-label.ts`, the unit under test. Its signature, as used here, is `(code, currentLang, { te, t })`.
- `localeNativeNames` from `@/i18n`. The tests mutate this shared object to simulate a native name from the manifest.

## Notes
- The second argument is the current viewing language, not the language being labelled. One test confirms that `languageLabel('es', 'it', ...)` uses Italian `Intl.DisplayNames`.
- The `Intl.DisplayNames` tests compare against `new Intl.DisplayNames(...)` output directly, so they depend on the runtime's ICU data instead of hard-coded strings.
- The `Intl.DisplayNames` fallback test relies on `localeNativeNames.es` being unset. `afterEach` cleanup makes that work, so keep the cleanup if you add tests.

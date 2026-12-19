---
source: tests/unit/i18n/language-label.spec.ts
generated_at: 2026-12-19T04:39:15.031038+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. The tests guard against a regression where a language added by the API at runtime, with no `generic.<code>` translation in this build, was shown as the raw dictionary key.

## Key elements
- `describe('languageLabel')`: the single suite. It calls `languageLabel(code, currentLang, { te, t })`, where `te` and `t` are stubbed translation helpers.
- `afterEach`: deletes `localeNativeNames.es` so manifest state set in one test doesn't leak into the next.
- Test cases, one for each step of the fallback chain:
  1. If `te` says `generic.<code>` exists, the label is the result of `t` (the app's own translated name).
  2. If nothing is translated, the label is the manifest's native name from `localeNativeNames` (e.g. `'Español'`).
  3. If the manifest has no native name, the label comes from `Intl.DisplayNames` in the current viewing language, and it is not the raw `generic.es` key.
  4. `Intl.DisplayNames` uses the current viewing language (the second argument), not the language being labelled. Labelling `es` while viewing `it` gives the Italian display name.
  5. If `Intl.DisplayNames` finds nothing, as with `'made-up-code'`, the bare code is returned.

## Relationships
This file has no graph neighbors. Its only dependencies are imports:
- `localeNativeNames` from `@/i18n`, which the tests mutate directly to simulate the manifest's native names.
- `languageLabel` from `@/i18n/language-label.ts`, the unit under test.

## Notes
- `localeNativeNames.es` must be absent for the `Intl.DisplayNames` tests. The `afterEach` cleanup ensures this.
- The `Intl.DisplayNames` expectations are computed at runtime, so they depend on the host's ICU data rather than hard-coded strings.

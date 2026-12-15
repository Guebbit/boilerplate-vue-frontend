---
source: tests/unit/i18n/language-label.spec.ts
generated_at: 2026-12-14T12:15:46.477329+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/i18n/language-label.spec.ts

## Purpose
Vitest unit tests for `languageLabel`, which produces the display label for a language in the language switcher. The tests guard against a regression where a language the API added at runtime, with no `generic.<code>` translation in this build, was rendered as the raw dictionary key.

## Key elements
- **`describe('languageLabel')`**: the only suite. It calls `languageLabel(code, currentLang, { te, t })`, where `te` and `t` are stubbed translation helpers (an existence check and a translate function).
- **`afterEach`**: deletes `localeNativeNames.es` so manifest state set in one test doesn't leak into the next.
- **Fallback-chain tests**, in order of precedence:
  1. If `te` reports a `generic.<code>` key, the label is the translated name from `t` (`'italiano'`).
  2. Otherwise it uses the manifest's native name from `localeNativeNames` (`'Español'`).
  3. If there is no native name either, it uses `Intl.DisplayNames` and not the raw key.
  4. `Intl.DisplayNames` is built from the **current viewing language** (the second argument), not the language being labelled. The test labels `es` while viewing in `it`.
  5. If nothing resolves, such as for `'made-up-code'`, it returns the bare code.

## Relationships
This file has no graph neighbors. It imports `localeNativeNames` from `@/i18n`, which the tests mutate directly to simulate a manifest entry. It also imports `languageLabel` from `@/i18n/language-label.ts`, the unit under test. Neither import is a tracked dependency-graph edge.

## Notes
- Tests 3 and 4 assume `localeNativeNames.es` is unset at that point. Test 2 sets it and `afterEach` clears it.
- Expected values for the `Intl.DisplayNames` cases are computed at runtime with `Intl.DisplayNames`, so they don't depend on hard-coded locale strings.

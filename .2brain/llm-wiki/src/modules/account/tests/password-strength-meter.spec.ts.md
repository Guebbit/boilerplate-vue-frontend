---
source: src/modules/account/tests/password-strength-meter.spec.ts
generated_at: 2026-12-14T10:24:37.611674+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-strength-meter.spec.ts

## Purpose
Vitest unit spec for `PasswordStrengthMeter.vue`. It checks that the meter renders nothing for an empty password, shows a bar and label once a score exists, and never renders a breach warning. The breach warning belongs to a separate component, the hint in `use-password-breach-check.ts`.

## Key elements
- `score`: a module-level `ref<0|1|2|3|4>()` that stands in for the strength score. Unset means "not yet scored".
- `vi.mock('../composables/use-password-strength.ts', ...)`: replaces `usePasswordStrength` (in `src/modules/account/composables/use-password-strength.ts`) with a stub that returns `{ score }`, so tests control the score directly.
- `mountMeter(password)`: mounts `PasswordStrengthMeter` with the `password` prop and the `i18n` and `vuetify` plugins.
- Tests:
  - **Empty password**: with `score` unset, `[data-test="password-strength-meter"]` does not exist.
  - **Scored password**: with `score = 4`, the meter element exists and the text contains `Strong`.
  - **Breach warning**: with `score = 0`, `[data-test="password-breached-warning"]` does not exist.

## Relationships
- `src/modules/account/components/PasswordStrengthMeter.vue`: the component under test. It is mounted with a `password` prop and reads the score from the mocked composable.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called once at import time, before the tests run, to wire modules into the core.
- Also depends on `@/i18n` (`i18n`, `loadLocale`) and `@/ui/vuetify`.

## Notes
- `score` is shared across tests and is not reset in `beforeEach`. Each test sets it explicitly, so keep that pattern when adding tests.
- The first two tests call `loadLocale('en')` so that the `Strong` label text resolves. The third does not, since it asserts absence only.
- The `wire-modules` import path is relative with a `.ts` extension, not an `@/` alias.

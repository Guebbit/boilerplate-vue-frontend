---
source: src/modules/account/tests/password-strength-meter.spec.ts
generated_at: 2026-12-19T06:15:07.483790+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-strength-meter.spec.ts

## Purpose
Vitest unit spec for the `PasswordStrengthMeter.vue` component. It checks that the meter renders nothing for an empty password, shows a bar and label once a score exists, and never renders a breach warning. The breach hint is a separate component, tied to `use-password-breach-check.ts`.

## Key elements
- `wireModulesIntoCore()`: called once at module load to set up module wiring before any mounting.
- `score`: a module-level `ref<0|1|2|3|4>()` that stands in for the strength score. Tests set it directly. `undefined` means not yet scored.
- `vi.mock('../composables/use-password-strength.ts', ...)`: replaces `usePasswordStrength` from `src/modules/account/composables/use-password-strength.ts` with a stub that returns `{ score }`, so the real scoring logic is not run.
- `mountMeter(password)`: helper that mounts the component with the `password` prop and the `i18n` and `vuetify` plugins.
- Test cases:
  - **Empty password:** loads the `en` locale, sets `score` to `undefined`, and expects no `[data-test="password-strength-meter"]` element.
  - **Scored password:** sets `score = 4` and mounts with `'correct-horse'`. It expects the meter element to exist and the text to contain `Strong`.
  - **No breach warning:** sets `score = 0` and expects no `[data-test="password-breached-warning"]` element.

## Relationships
- Mounts and tests `src/modules/account/components/PasswordStrengthMeter.vue`. It targets the `data-test` hooks `password-strength-meter` and `password-breached-warning`.
- Imports `wireModulesIntoCore` from `tests/support/unit/wire-modules.ts`, which it calls before the tests run.
- Also uses the app's `i18n` and `loadLocale` from `@/i18n` and the `vuetify` plugin from `@/ui/vuetify`. Neither is a graph neighbor.

## Notes
- The score is shared module-level state, and each test sets it explicitly. Keep that up when adding tests.
- The third test doesn't call `loadLocale('en')`, unlike the first two. It only asserts that an element is absent.
- The header comment says the meter never blocks submission. No test in this file checks that.

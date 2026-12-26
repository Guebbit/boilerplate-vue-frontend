---
source: src/modules/account/tests/password-strength-meter.spec.ts
source_sha256: 65e7771931537622c177707731b56278f1dbf8c53bd71e42d2df03cbc1eec464
context_sha256: 8bd80729d0b26ffb881142209207eebc09ca49300ae5f8bb66922da069eb9e40
generated_at: 2026-12-24T23:34:32.259333+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-strength-meter.spec.ts

## Purpose
Vitest unit spec for `PasswordStrengthMeter.vue`. It checks that the meter renders nothing for an empty password, shows a bar and label once a score exists, and never renders a breach warning. The breach warning belongs to a separate component, not this one.

## Key elements
- `wireModulesIntoCore()`: called at module load to set up module wiring for the test environment.
- `score`: a module-level `ref<0|1|2|3|4>()` standing in for the score the mocked composable reports. Unset means not yet scored.
- `vi.mock('../composables/use-password-strength.ts', ...)`: replaces `usePasswordStrength` (in `src/modules/account/composables/use-password-strength.ts`) with a stub that returns `{ score }`. Tests drive the component by changing `score.value`.
- `mountMeter(password)`: mounts the component with the `password` prop and the `i18n` and `vuetify` plugins.
- Test cases:
  - Empty password: `[data-test="password-strength-meter"]` does not exist.
  - Score of 4 with password `correct-horse`: the meter element exists and the text contains `Strong`.
  - Score of 0: `[data-test="password-breached-warning"]` does not exist.

## Relationships
- `src/modules/account/components/PasswordStrengthMeter.vue`: the component under test, mounted via `@vue/test-utils`.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which is called once at the top of the file.

## Notes
- The scoring composable is mocked, so the real scoring logic is not exercised here.
- `@/i18n` and `@/ui/vuetify` supply the plugins for mounting. `loadLocale('en')` loads English messages so the label text can be asserted.
- `score` is shared across tests and is not reset between them. The third test sets `score.value = 0` explicitly.
- The first two tests call `loadLocale('en')`. The third does not, and it only asserts that an element is absent.
- In the first test, `score` is `undefined` and the password is empty, so it doesn't isolate which of the two causes the empty render.

---
source: src/modules/account/components/PasswordStrengthMeter.vue
source_sha256: c2d331c54e350dc1ac67ca54e65cd0dc42885ee2c0d7fe9619f4973e9f4abfc0
context_sha256: db080826483a199b518bc55ed35dfe08e16dd90fadc5b8b562414952aab41745
generated_at: 2026-12-14T10:07:47.890156+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/PasswordStrengthMeter.vue

## Purpose
A live, advisory-only strength bar for a password field. It scores the password via `usePasswordStrength` and shows a colored progress bar plus a translated label. It renders nothing for an empty password and never blocks submission; the schema and server-side checks are the real gate. The breach warning is a separate component and is not handled here.

## Key elements
- **`password` prop** (`string`, required): the candidate password, read reactively.
- **`usePasswordStrength`**: called with `computed(() => props.password)`. Only its `score` is used. `score` is `undefined` when there is nothing to score, otherwise 0–4 (zxcvbn).
- **`STRENGTH_LEVELS`**: maps each score 0–4 to an i18n label key and a Vuetify color. Very weak and weak use `error`, fair uses `warning`, good and strong use `success`.
- **`percent`**: `0` when the score is undefined, otherwise `((score + 1) / 5) * 100`. A score of 0 therefore fills 20%.
- **`color`** and **`label`**: derived from the score, `undefined` when there is no score. The label is translated with `t('users-form.<label key>')`.
- **Template**: a `div[data-test="password-strength-meter"]` shown only when `password.length > 0`. It contains a `v-progress-linear` (height 6, rounded, `aria-hidden="true"`) and a `<p aria-live="polite">` with the label.

## Relationships
- **`src/modules/account/composables/use-password-strength.ts`**: supplies the `score` this component displays.
- **`src/modules/account/components/ProfilePasswordChange.vue`, `src/modules/account/views/PasswordResetConfirm.vue`, `src/modules/account/views/Signup.vue`**: the password-entry screens in this module, which use the meter.
- **`src/modules/account/tests/password-strength-meter.spec.ts`**: the component's test file.
- **`src/modules/account/index.ts`**: the account module's entry point.

## Notes
- The progress bar is hidden from assistive tech. The label paragraph is the accessible output, announced politely as it changes.
- Label translations are under the `users-form` i18n namespace.

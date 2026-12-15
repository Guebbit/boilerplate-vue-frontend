---
source: src/modules/account/tests/login-view-i18n.spec.ts
source_sha256: b020c087dde4cc1def99f1efb78df328202358e8e665074916fa4794a5558530
context_sha256: 437815e3bc2a214980bf7f0babb234f1ac1ac806dc48668f3b06abcff27c5696
generated_at: 2026-12-14T10:22:21.519585+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/login-view-i18n.spec.ts

## Purpose
A Vitest spec that checks the `Login` view is really wired to `usersSchema` and vue-i18n's `revalidateOn`. It mounts the real view, triggers a validation error, switches language mid-form, and reads the rendered `v-text-field` error text. Neither the schema nor vue-i18n is mocked.

## Key elements
- `wireModulesIntoCore()`: called at module top level so the modules' locale keys are loaded into the i18n instance. Without it, assertions would compare raw keys to translations.
- `emailInvalidMessage()`: parses `{ email: 'nope', username: 'ada' }` with `usersSchema`, returns the `email` issue message in the active locale, and asserts it is not a raw `users-form.` key.
- `mountLogin()`: mounts `Login` with `createPinia()`, `vuetify` and `i18n` as plugins.
- `errorTexts(wrapper)`: returns the text of every `.v-messages__message` node.
- `vi.mock('vue-router', ...)`: stubs `RouterLink`, `useRoute` and `useRouter`.
- `vi.mock('@api', ...)`: keeps the real module but makes `getConfig` reject with `offline`, so the OAuth block falls back to offering nothing.
- Test "re-translates a displayed validation error":
  - Enters an invalid email and submits the form.
  - Expects the English message `Check your email address for typos or a missing domain` to be rendered.
  - Switches to `it` with `loadLocale`.
  - Expects the Italian message to be rendered and the English one gone.
- Test "does not put errors on a pristine form just because the language changed": switches to `it` on an untouched form and expects no error messages.
- `beforeEach` and `afterEach` reset the locale to `en`.

## Relationships
- `src/modules/account/views/Login.vue`: the view under test, mounted in every case.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which loads module locale dictionaries into the shared i18n instance.
- Also depends on `@/i18n` (`i18n`, `loadLocale`), `@/ui/vuetify`, and `usersSchema` from the `@/modules/users` barrel.

## Notes
- Expected copy comes from `usersSchema` via the users barrel, not from users' locale JSON. Lint rejects reading a sibling module's dictionary directly.
- The test also compares against the literal English and Italian strings, so drift in the `users-form.email-invalid` entry of the users English dictionary fails it.
- Checking both that the Italian text is present and that the English text is absent catches a field that renders both.
- The `getConfig` mock exists because an unmocked request could hit a dev server on the API port and return HTML, which would break the render.

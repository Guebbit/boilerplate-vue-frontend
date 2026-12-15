---
source: src/modules/account/tests/password-reset-request-view.spec.ts
source_sha256: 89cfb5d7e7f9b509e7db5c68835a7ed506c5d66b916177933034f799f4d8f557
context_sha256: d52ee07853b74038e667f0ecb50693eebb75ddc1a4064785bf713bf296fb65b8
generated_at: 2026-12-14T10:24:27.410146+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/password-reset-request-view.spec.ts

## Purpose
Vitest spec that mounts the real `PasswordResetRequest` ("forgot password") page and checks its behavior: what it refuses before sending anything, what it sends, and how a refused request is shown. A field error named by the API appears on that field. Any other error blocks the form in place.

## Key elements
- `router`: a memory-history router built from the app's real module routes (`collectModuleRoutes(enabledModules)`) under `/:locale`. The page uses it to link back to login.
- `mountPage()`: spies on `useAccountAuthStore().requestPasswordReset` **before** mounting, because the view destructures the action at setup. Mounts the view with the router, Vuetify and i18n plugins. Returns `{ wrapper, request }`.
- `submitEmail(wrapper, email)`: sets the value on the `input` inside `[data-test=password-reset-email]` (the `data-test` attribute lands on Vuetify's wrapper), submits the `form`, then awaits `flushPromises`.
- `emailMessage(wrapper)`: text of `.v-messages` under the email field. It is empty when the field is valid.
- `beforeEach`: sets a fresh Pinia, loads the `en` locale, and navigates the router to `/en/password-reset`.
- Test cases:
  - An invalid address is refused: the store is not called and a field message is shown.
  - A valid address is sent as `requestPasswordReset('ada@example.com', undefined)`, called exactly once, with no error banner.
  - A 422 problem whose error carries `field: 'email'` shows its message on the email field, with no banner.
  - A 500 problem with no field shows `[data-test=password-reset-request-error]`.

## Relationships
- `src/modules/account/views/PasswordResetRequest.vue`: the component under test. The selectors `password-reset-email` and `password-reset-request-error` are its `data-test` hooks.
- `src/modules/account/stores/auth.ts`: provides `useAccountAuthStore`. Its `requestPasswordReset` action is spied and mocked, so no HTTP request is made.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to wire the modules into the core.
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds the rejected API problems used in the error cases.
- Also uses the real `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- The second argument to `requestPasswordReset` is the antibot token from `withAntibotToken`. It is `undefined` here because no module contributes a `human-check`. The solved-token case is covered in `signup-antibot.spec.ts`.
- The field-error mock mirrors what `onResponseReject` passes on: the contract's `details.field` lifted to a top-level `field`.
- The tests return promise chains instead of using `async`/`await`.

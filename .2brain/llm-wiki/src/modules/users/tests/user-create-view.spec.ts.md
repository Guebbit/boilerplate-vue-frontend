---
source: src/modules/users/tests/user-create-view.spec.ts
source_sha256: 52696ab10b3f94181ffbc03ac67fa4012d39872c51f6af97d77b8985369ab218
context_sha256: fae3625e8264b5b89bc3b2a5afde5be2738f37962331d2b81eb4450f9b1e9bf7
generated_at: 2026-12-14T11:16:00.371710+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/user-create-view.spec.ts

## Purpose
Vitest spec for the admin create-user page (`UserCreate.vue`). It mounts the real view against a real memory-history router and checks the following:
- what the form refuses before sending
- the exact payload it sends
- where a successful create navigates
- that an API refusal blocks the form in place

Only the store's `createUser` action is spied.

## Key elements
- **`router`**: a memory-history router. Its routes are `/:locale` with `collectModuleRoutes(enabledModules)` as children, so a successful create navigates for real.
- **`mountPage()`**: spies `useUsersStore().createUser` before mounting, because the view destructures it at setup. It mounts `UserCreate` with the router, vuetify and i18n plugins, and returns `{ wrapper, create }`.
- **`fillAndSubmit(wrapper, {email, username})`**: sets the value on the `input` inside the `[data-test=user-email]` and `[data-test=user-username]` wrappers, submits the form, then flushes promises.
- **`beforeEach`**: sets a fresh Pinia and gives the session store `grantableRoles = ['customer','manager','admin']`. It then loads the `en` locale and routes to `/en/users/create`.
- **`afterEach`**: pushes `/en/users/create` again so a pending lazy-route navigation is superseded before the environment is torn down.
- **Test cases** (`describe('UserCreate')`):
  - The "Active" switch defaults to on, and `active: false` is sent when it is turned off.
  - An invalid email is refused and nothing is sent.
  - The payload is exactly `{email, username, role: undefined, active: true, locale: undefined, imageUpload: undefined}`, called with `{ requestOptions: undefined }`. The test then waits for navigation to `/en/users/u-new`.
  - There is no password field and no setup-email switch. A note says the owner is "emailed a link". No `password` or `sendSetupEmail` key is sent.
  - A 500 problem shows `user-create-submit-error` and stays on the create route.
  - The submit button is disabled while a create is in flight, and `create` is called only once.
  - A 422 problem with `field: 'email'` shows on the email field, not in the banner.
  - A caller with `grantableRoles = ['support']` sees only "No staff role" and `support` in the `user-role` select.
  - A caller with no grantable roles has no role field, and `role: undefined` is sent.

## Relationships
- **`src/modules/users/views/UserCreate.vue`**: the component under test.
- **`src/modules/users/store.ts`**: `useUsersStore().createUser` is spied and mocked with resolved or rejected values.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time to wire the modules into the core.
- **`tests/support/unit/fixtures.ts`**: `aProblem(status, errors)` builds the rejected API problems.
- **`tests/support/unit/fixtures-users.ts`**: `aUser(...)` builds the resolved user returned by the mocked create.

## Notes
- The `disabled`-while-loading test guards a regression. In Vuetify 4.1.5, `:loading` alone did not disable the button, so a second click or Enter sent a second request. `FormCard` now also binds `:disabled="loading"`.
- `data-test` attributes land on Vuetify's outer wrapper, so tests target the inner `input`. The role select is found by component name `VSelect` and its `items` prop.
- Success navigation resolves a lazy route after the test body returns, so the `afterEach` reset is needed to avoid `history is not defined`.

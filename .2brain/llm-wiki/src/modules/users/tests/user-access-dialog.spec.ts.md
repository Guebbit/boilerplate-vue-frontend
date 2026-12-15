---
source: src/modules/users/tests/user-access-dialog.spec.ts
source_sha256: 4e29529692da1c5edb981cbf50f2293f25515b93c1cd695691a40e71f8b34927
context_sha256: c6e784bbcbfee86af7e381a7cd44738a150a829ded8f9402440d8ab851006f38
generated_at: 2026-12-14T11:15:44.269891+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/user-access-dialog.spec.ts

## Purpose
Vitest unit spec for `UserAccessDialog.vue`. It mounts the component directly, with Vuetify's `VDialog` stubbed as a plain `<div><slot /></div>` so the content renders regardless of open state (the same technique as `entries-import-dialog.spec.ts`). It covers the picker → confirm flow, the skip-picker entry used by `UserEdit.vue`, the self-deactivation warning, the "only changed fields" payload, and which controls the picker enables.

## Key elements
- `mountDialog(props)`: mounts the dialog with `modelValue: false`, then sets it to `true`. This mimics what `useUserAccessDialog().request()` does and triggers the component's internal `watch(isOpen, ...)` that seeds `selectedRole` and `selectedActive`. It returns a promise of the wrapper.
- `disabledOf(wrapper, test)`: returns true if the `[data-test=...]` element has the `v-input--disabled` class.
- `beforeEach`: creates a fresh Pinia, sets `useSessionStore().grantableRoles` to `['customer','manager','admin']` (an admin-like caller), and awaits `loadLocale('en')`.
- `describe('UserAccessDialog')` checks:
  - The dialog starts on the picker step, and Continue is disabled until something changes.
  - Continue then Confirm emits `confirm` with only the changed fields, e.g. `{ role: undefined, active: false }`.
  - With `skipPicker`, the dialog goes straight to the confirm step, with no role picker and no back button.
  - A skip-picker confirm emits `{ role: 'manager', active: undefined }`.
  - A `chosenRole` of `''` is emitted as `role: null`.
  - Cancel emits `cancel` and no `confirm`.
  - The `user-access-self-warning` element appears only when the viewer deactivates their own account. It does not appear for another user.
- `describe('UserAccessDialog — what the picker offers')` checks that the row's `actions` decide what is enabled:
  - The role select follows `assignRole`.
  - The status switch follows `activate`/`deactivate`.
  - The admin's own role is offered when the server allows it.
  - An empty `grantableRoles` disables the role select.
  - A caller who can grant only `support` sees the items `''` ("No staff role"), `support`, and the account's current role (`manager`).

## Relationships
- `src/modules/users/components/UserAccessDialog.vue`: the component under test. It is driven through its `data-test` hooks (`user-access-role`, `-active`, `-continue`, `-confirm`, `-back`, `-cancel`, `-self-warning`) and its `confirm`/`cancel` events.
- `src/modules/users/composables/use-user-access-dialog.ts`: the spec imports only the types `UserAccessDialogTarget` and `UserAccessDialogRequestOptions` for the props. The composable's `request()` flow is imitated, not run.
- `tests/support/unit/fixtures-users.ts`: provides `ALL_USER_ACTIONS` and `userActionsOf({...})` to build per-row `actions` permission sets.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs once at module load, before any test.
- It also uses the session store, `i18n`/`loadLocale`, and the Vuetify plugin.

## Notes
- Tests use promise chains (`.then`) rather than `async`/`await`, and they return the promise to vitest.
- The self-warning tests set `useSessionStore().viewer` to match the target's `id`.
- One test comment says a Support role holds the edit key but not the ban key. That is the case where the status switch is disabled.

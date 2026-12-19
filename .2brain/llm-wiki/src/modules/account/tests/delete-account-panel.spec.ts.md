---
source: src/modules/account/tests/delete-account-panel.spec.ts
generated_at: 2026-12-19T06:14:18.204041+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/delete-account-panel.spec.ts

## Purpose
Vitest spec for the account-deletion panel (`ProfileDeleteAccount.vue`). It covers two outcomes. When the API accepts the request, the user is sent Home and a toast names the erasure date. When the API refuses it, the user stays on the page and the panel shows the API's own error sentence next to the button.

## Key elements
- **`addMessage` mock**: created with `vi.hoisted`. `useNotificationsStore` from `@guebbit/vue-toolkit` is mocked to return `{ addMessage }`, and the rest of the toolkit is kept through `importOriginal`.
- **`beforeEach`**: sets a fresh active Pinia and awaits `loadLocale('en')`.
- **`router`**: a bare memory-history router with no routes. The panel needs one to exist, and a refusal never navigates.
- **Accept test** (`goes Home and names the erasure date`):
  - Stubs `useDialogStore().confirm` to resolve `true`.
  - Stubs `useAccountProfileStore().requestAccountDelete` to resolve `requestedAt` and `purgeAt` timestamps.
  - Spies on `router.push`.
  - Mounts the component, clicks the first `button`, and flushes promises.
  - Asserts `push` was called exactly once with an object containing `name: 'Home'`.
  - Asserts `addMessage` received a string containing `2026` and a string matching a `H:MM` or `HH:MM` time pattern.
- **Refuse test** (`shows the refusal sentence in place of the success toast`):
  - Stubs `confirm` to resolve `true`.
  - Stubs `requestAccountDelete` to reject with `{ status: 500, errors: [{ code: 'INTERNAL_SERVER_ERROR', message: 'Something went wrong, try again later.' }] }`.
  - After the click, asserts that `[data-test=profile-delete-account-error]` contains that message.

## Relationships
- **`src/modules/account/components/ProfileDeleteAccount.vue`**: the component under test. It is mounted with the router, Vuetify and i18n plugins.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore().requestAccountDelete` is spied on to simulate API acceptance or refusal.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before the tests run.

## Notes
- The `vi.mock` call is hoisted. `addMessage` therefore has to come from `vi.hoisted`, and the component import comes after the mock.
- The `router` is shared across both tests. The success test replaces `router.push` with `vi.spyOn(...).mockResolvedValue`. The failure test never asserts on navigation.
- The refusal test only checks that the error text appears. It does not assert that `addMessage` was not called, although its title says the error appears "in place of the success toast".
- The toast date assertions are loose. They check for `2026` and a time pattern, not an exact formatted string.
- The spec also imports `useDialogStore` (`@/ui/dialog.ts`), `i18n` and `loadLocale` (`@/i18n`), and `vuetify` (`@/ui/vuetify`). These are not graph neighbors.

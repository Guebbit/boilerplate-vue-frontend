---
source: src/modules/account/tests/delete-account-panel.spec.ts
generated_at: 2026-12-14T10:18:48.534938+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/delete-account-panel.spec.ts

## Purpose
Vitest spec for the `ProfileDeleteAccount` panel. It checks the two outcomes of requesting account deletion: when the API accepts, the visitor is sent Home and a toast names the erasure date. When the API refuses, the panel stays in place and shows the API's own error sentence next to the button.

## Key elements
- **Module mocks**: `@guebbit/vue-toolkit` is partially mocked (real exports kept via `importOriginal`). `useNotificationsStore` is replaced with `() => ({ addMessage })`, where `addMessage` is a `vi.hoisted` spy.
- **`beforeEach`**: sets a fresh Pinia with `setActivePinia(createPinia())` and awaits `loadLocale('en')`.
- **`router`**: a bare `createRouter` with `createMemoryHistory()` and no routes. It only has to exist, since a refusal never navigates.
- **Accept test** (`goes Home and names the erasure date`):
  - Stubs `useDialogStore().confirm` to resolve `true`.
  - Stubs `useAccountProfileStore().requestAccountDelete` to resolve `{ requestedAt, purgeAt }`.
  - Stubs `router.push`.
  - Mounts the panel and clicks the `button`, then `flushPromises()`.
  - Asserts `push` was called exactly once with an object containing `name: 'Home'`.
  - Asserts `addMessage` received a string containing `2026` and a string matching a time pattern `\d{1,2}:\d{2}`.
- **Refuse test** (`shows the refusal sentence in place of the success toast`):
  - Stubs `confirm` to `true`.
  - Makes `requestAccountDelete` reject with `{ status: 500, errors: [{ code: 'INTERNAL_SERVER_ERROR', message: ... }] }`.
  - After clicking, asserts that `[data-test=profile-delete-account-error]` contains `'Something went wrong, try again later.'`.

## Relationships
- **`src/modules/account/components/ProfileDeleteAccount.vue`**: the component under test, mounted with the `router`, `vuetify` and `i18n` plugins.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore().requestAccountDelete` is spied on to simulate API acceptance or refusal.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before the tests run.

## Notes
- Imports of the component, stores and `wireModulesIntoCore()` come after the `vi.mock` call. `addMessage` is created with `vi.hoisted` so the hoisted mock factory can reference it.
- The refuse test does not assert on navigation or on `addMessage`. Its title implies the success toast is absent, but the assertion only checks the inline error text.
- `addMessage` is a shared module-level spy and is not reset in `beforeEach`. The tests do not clear call history themselves.
- The dialog store (`useDialogStore`, imported from `@/ui/dialog.ts`) has its `confirm` stubbed, and `i18n`/`loadLocale` and `vuetify` come from `@/i18n` and `@/ui/vuetify`.

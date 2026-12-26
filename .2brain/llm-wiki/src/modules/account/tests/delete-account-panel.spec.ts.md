---
source: src/modules/account/tests/delete-account-panel.spec.ts
source_sha256: 4f6236eac824ae3ecb911749406dba6b4b424f4d330e5c9c8761fdf9c3a66b97
context_sha256: 692b25858ae63ba997fb697fe12a9e413f5ff52daf43d3478abe122c7c91dbee
generated_at: 2026-12-24T23:34:09.610726+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/delete-account-panel.spec.ts

## Purpose
Vitest spec for the account-deletion panel (`ProfileDeleteAccount.vue`). It checks two outcomes of requesting deletion. If the API accepts, the visitor goes Home and sees a toast naming the erasure date. If the API refuses, the panel stays on the page and shows the API's own error sentence next to the button.

## Key elements
- **`addMessage` mock**: created with `vi.hoisted`. `vi.mock('@guebbit/vue-toolkit', …)` keeps the real module but overrides `useNotificationsStore` to return `{ addMessage }`. This lets the tests assert on toasts.
- **`router`**: a bare `createRouter` with `createMemoryHistory()` and no routes. The panel only needs a router to exist.
- **`beforeEach`**: installs a fresh Pinia with `setActivePinia(createPinia())` and awaits `loadLocale('en')`.
- **Accepted-request test** (`goes Home and names the erasure date`):
  - Mocks `useDialogStore().confirm` to resolve `true`.
  - Mocks `useAccountProfileStore().requestAccountDelete` to resolve `{ requestedAt, purgeAt }`.
  - Spies on `router.push`, mounts the component, clicks the button and flushes promises.
  - Asserts `push` was called exactly once with an object containing `name: 'Home'`.
  - Asserts `addMessage` received a string containing `2026` and a string matching a `H:MM`-style time (`/\d{1,2}:\d{2}/`).
- **Refused-request test** (`shows the refusal sentence in place of the success toast`):
  - Mocks `confirm` to resolve `true`.
  - Mocks `requestAccountDelete` to reject with `{ status: 500, errors: [{ code: 'INTERNAL_SERVER_ERROR', message: 'Something went wrong, try again later.' }] }`.
  - Asserts that `[data-test=profile-delete-account-error]` contains that message.

## Relationships
- **`src/modules/account/components/ProfileDeleteAccount.vue`**: the component under test. It is mounted with the `router`, `vuetify` and `i18n` plugins. The tests click its single `button` and read its `data-test=profile-delete-account-error` element.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore().requestAccountDelete` is spied on to simulate API acceptance or rejection.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before any test runs.

## Notes
- `vi.mock` calls are hoisted by Vitest. The `addMessage` mock is shared by both tests, and the spec contains no `addMessage.mockClear()` or other reset.
- Despite its name, the refusal test does not assert that the success toast is absent or that no navigation happened. It only checks the error text.
- The success test's date assertions are loose. They check for the year `2026` and a time pattern, not an exact format.

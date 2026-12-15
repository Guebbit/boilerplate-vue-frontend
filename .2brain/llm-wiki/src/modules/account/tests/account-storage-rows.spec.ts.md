---
source: src/modules/account/tests/account-storage-rows.spec.ts
source_sha256: 4178c8285be94588ebce94417259f260912903930ffb394895bce150a9160a8d
context_sha256: 528738d46e450bb9e2c9bd272be812b58f23a59239b59d025e5b80759a37cc11
generated_at: 2026-12-14T10:17:02.491451+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/account-storage-rows.spec.ts

## Purpose
Vitest spec for the `AccountStorageRows` component, which renders the cookies-and-storage rows owned by the `account` module: what keeps a visitor signed in and the OAuth hand-off keys. It checks that the two "remember me" rows print the lifetimes the deployment states, not hard-coded numbers.

## Key elements
- **`vi.mock('vue-i18n')`**: keeps the real module but replaces `useI18n` with a `t` that returns the key, followed by `JSON.stringify(parameters)` when parameters are given. Assertions therefore match strings like `lifetimeStaff {"days":14,"hours":2}`.
- **`mountRows()`**: spies on `useCredentialStore().loadSessionMode` and resolves it to `undefined`, so the rows are tested without the session config fetch. It then mounts `AccountStorageRows` with the Vuetify plugin.
- **`beforeEach`**: installs a fresh Pinia with `setActivePinia(createPinia())`.
- **Test 1 (session tier)**: sets `lifetimes` on the credential store to `{ short: 86_400, medium: 604_800, long: 1_209_600 }` seconds with `staffLifetimeSeconds: 7200`. It expects the `session` row to contain `lifetimeStaff {"days":14,"hours":2}` and the `rememberMe` row to contain `rememberMe.lifetime {"days":14}`.
- **Test 2 (before config)**: with no lifetimes set, the `rememberMe` row shows `—`.
- **Test 3 (row set)**: the `isAuth` and `oauthState` rows exist, and `guestCart` does not.

## Relationships
- **`src/modules/account/components/AccountStorageRows.vue`**: the component under test. Rows are located by `data-test="storage-row-<name>"` selectors (`session`, `rememberMe`, `isAuth`, `oauthState`, `guestCart`).
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` supplies the `lifetimes` state that the rows render. The test writes `lifetimes` directly and stubs `loadSessionMode`.

## Notes
- The `—` placeholder test shows the component does not display a number of its own until the session config has answered.
- The mount uses a bare `<tbody>`-style component with no wrapping table, as the `mountRows` doc comment explains.
- The i18n mock means the tests check translation keys and parameters, not translated text.
- The `isAuth`/`oauthState` vs. `guestCart` assertions pin the component's scope to sign-in cookies and OAuth hand-off keys, with no cart storage.

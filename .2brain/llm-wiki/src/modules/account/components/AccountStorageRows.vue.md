---
source: src/modules/account/components/AccountStorageRows.vue
source_sha256: a5d75d9cc915cda3a3e210c56c7a927328522df5c76daab724728d0e19d4fc55
context_sha256: f3a8f6754ce1c22c7a1b267b7e26dcc1f1a5cf542cabd56dd01b862785415695
generated_at: 2026-12-14T10:06:33.119317+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AccountStorageRows.vue

## Purpose
A Vue single-file component that renders the account module's cookies-and-storage rows as a single `<tbody>`. It covers what keeps a visitor signed in (`session`, `isAuth`, `rememberMe`, the device marker) and the OAuth hand-off keys. The module contributes it to the `privacy-storage` slot, so a build without `account` lists none of these rows.

## Key elements
- **`items`**: `BROWSER_STORAGE_ITEMS` filtered to entries whose `owner` is `'account'` or `'backend'`. The `'account'` entries come from the module's own `browser-storage.yaml`. The `'backend'` entries are the cookies the backend sets, i.e. the session and sign-in cookies.
- **`lifetimes`**: a ref obtained with `storeToRefs(useCredentialStore())`. It holds the deployment's stated session lifetimes from its public config.
- **`onMounted` hook**: calls `loadSessionMode()` on the credential store, discarding the promise with `void`. The code comment says it never rejects, since a failed read is dropped and retried. A failed read leaves the lifetimes blank.
- **`lifetimeOf(item)`**: computes the lifetime cell override for a row.
  - It returns `undefined` for any row other than `session` and `rememberMe`, so those rows keep their own text.
  - It returns `'—'` until `lifetimes` has loaded.
  - Otherwise it takes `days = ceil(lifetimeSeconds.long / 86400)`.
  - For `session`, if `staffLifetimeSeconds` is defined, it uses the i18n key `browser-storage.rows.session.lifetimeStaff` with `days` and `hours` (`ceil(staffSeconds / 3600)`).
  - In all other cases it uses `browser-storage.rows.<id>.lifetime` with `days`.
- **Template**: a `<tbody>` with one `BrowserStorageRow` per item, keyed by `item.id` and passed `:item` and `:lifetime="lifetimeOf(item)"`.

## Relationships
- **`src/modules/account/stores/credential.ts`**: supplies `useCredentialStore`. The component reads `lifetimes` from it and triggers `loadSessionMode()`.
- **`src/modules/account/index.ts`**: not imported here. Based on the file's own docs, the module contributes this component to the `privacy-storage` slot.
- **`src/modules/account/tests/account-storage-rows.spec.ts`**: the spec for this component.
- It also uses `BROWSER_STORAGE_ITEMS` and the `BrowserStorageItem` type, the `BrowserStorageRow` component, `vue-i18n` and `pinia`. None of these is a graph neighbor.

## Notes
- Only the `session` and `rememberMe` rows get a computed lifetime. It follows the "remember me" (long) tier the server states, not a number defined on the page.
- The staff-specific wording applies only to the `session` row, and only when the server reports a staff lifetime.
- `items` is computed once at setup and is not reactive.

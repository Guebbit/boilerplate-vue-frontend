---
source: src/modules/account/tests/profile-connected-accounts.spec.ts
source_sha256: 01d8040f2d7bf7cc886d892cf07032b93ff3b2931b2277bfdbcee5408a3fdf52
context_sha256: 5a60fc79a927889955078c8344d5d2619cf3946a65e2fbcb2fb97ed4e00a8087
generated_at: 2026-12-24T23:35:09.773317+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-connected-accounts.spec.ts

## Purpose
Vitest unit spec for the `ProfileConnectedAccounts` panel. It covers the list of linked providers (label and date), the empty state, confirmed removal, and connecting a new provider through a server-issued consent URL.

## Key elements
- **`unlinkProvider` / `startLink`**: `vi.fn()` mocks for the store's removal action and for `startProviderLink`, which resolves to the consent URL.
- **`links` / `offered`**: mutable module-level state. They hold the linked providers and the providers the deployment offers. The mocked stores read them at call time, and `beforeEach` resets them (`links` to one GitHub entry, `offered` to `[]`).
- **`vi.mock` blocks**:
  - `src/modules/account/stores/oauth-links.ts` is replaced by a plain object exposing `links`, `fetchLinks` and `unlinkProvider`, plus `startProviderLink`.
  - `src/modules/account/stores/oauth-providers.ts` keeps its original exports and overrides only `useAccountOAuthProvidersStore`.
  - `pinia`'s `storeToRefs` is replaced by an identity function, because the mocked stores are plain objects.
- **`mountPanel`**: mounts the component with `createPinia()`, `vuetify` and `i18n`.
- **`beforeEach`**: clears mocks, resets `links` and `offered`, and awaits `loadLocale('en')`.
- **Tests, `ProfileConnectedAccounts` suite**:
  - The provider label reads "GitHub".
  - The empty state (`connected-empty`) shows when `links` is empty.
  - Removal does nothing when the dialog store's `confirm` resolves `false`.
  - Removal calls `unlinkProvider('github')` when `confirm` resolves `true`.
  - Pressing the button twice before the first answer calls `confirm` once and `unlinkProvider` once.
- **Tests, "connecting a provider" suite**:
  - Only offered providers that are not already linked get a connect button. With `google` and `github` offered and `github` linked, only the Google button shows, with the text "Connect Google".
  - Clicking connect calls `startLink('google', { continueTo: '/en/profile', locale: 'en' })` and then `location.assign` with the returned URL.
  - If the server rejects the request, the page does not navigate and `connected-action-error` shows the error message ("No such provider.").

## Relationships
- **`src/modules/account/components/ProfileConnectedAccounts.vue`**: the component under test. The spec drives it through its `data-test` hooks: `connected-item`, `connected-empty`, `connected-remove`, `connected-connect-<provider>` and `connected-action-error`.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before the mocks and tests.
- The spec also uses the dialog store, `i18n` and `loadLocale`, and `vuetify`, imported through the `@/` alias. The two store modules under `src/modules/account/stores/` are mocked.

## Notes
- The mocked stores return the current `links` and `offered` values when the store is created, so tests must set them before calling `mountPanel()`.
- The connect tests replace `location` with `vi.stubGlobal`. They call `vi.unstubAllGlobals()` only at the end of each test body, so a failed assertion would leave the stub in place.
- `confirm` is spied on after mounting, by calling the dialog store on the active Pinia instance. The component then uses that same spy.

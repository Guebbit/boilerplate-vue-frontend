---
source: src/modules/account/tests/profile-connected-accounts.spec.ts
generated_at: 2026-12-14T10:26:04.875310+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-connected-accounts.spec.ts

## Purpose
Vitest unit tests for the `ProfileConnectedAccounts` panel. They cover the list of linked OAuth providers (label and date per row), the empty state, removal gated by a confirmation dialog, and connecting a new provider through a server-issued consent URL.

## Key elements
- **`unlinkProvider` / `startLink`**: `vi.fn()` mocks for the store's removal action and for `startProviderLink`, which resolves the consent URL.
- **`links` / `offered`**: mutable module-level variables that the mocked stores read. Each test sets them to choose the linked providers and the providers the deployment offers.
- **`vi.mock('../stores/oauth-links.ts')`**: replaces `useAccountOAuthLinksStore` with a plain object (`links`, `fetchLinks`, `unlinkProvider`) and replaces `startProviderLink`.
- **`vi.mock('../stores/oauth-providers.ts')`**: keeps the original exports and overrides `useAccountOAuthProvidersStore` with `{ providers: offered, fetchProviders }`.
- **`vi.mock('pinia')`**: overrides `storeToRefs` with an identity function, because the mocked stores are plain objects.
- **`mountPanel()`**: mounts the component with `createPinia()`, `vuetify` and `i18n`.
- **`beforeEach`**: clears mocks, resets `links` to one GitHub link and `offered` to `[]`, and awaits `loadLocale('en')`.
- **`describe('ProfileConnectedAccounts')`** tests:
  - The GitHub row is labelled "GitHub".
  - The empty state (`connected-empty`) shows when there are no links.
  - Declining the confirmation does not call `unlinkProvider`.
  - Accepting it calls `unlinkProvider('github')`.
  - Two rapid clicks on the remove button produce one `confirm` call and one `unlinkProvider` call.
- **`describe('… — connecting a provider')`** tests:
  - Only offered providers that are not already linked get a connect button. With `google` and `github` offered and GitHub linked, only `connected-connect-google` appears, with the text "Connect Google".
  - Clicking connect calls `startLink('google', { continueTo: '/en/profile', locale: 'en' })`, then `location.assign` with the returned URL.
  - If the server rejects the request, `location.assign` is not called and the error message ("No such provider.") shows in `connected-action-error`.

## Relationships
- **`src/modules/account/components/ProfileConnectedAccounts.vue`**: the component under test. Tests find its elements through `data-test` attributes: `connected-item`, `connected-empty`, `connected-remove`, `connected-connect-<provider>` and `connected-action-error`.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at import time, before the tests run, to wire the modules into the core app.

## Notes
- The stores are mocked as plain objects, so the component's reactivity to store changes is not exercised.
- The two connect tests that stub `location` call `vi.unstubAllGlobals()` at the end of the test body. If an assertion fails first, the stub is not removed.
- The "declined" test awaits `flushPromises()` and then asserts that nothing was called. The "accepted" test uses `vi.waitFor` instead.
- The test spies on `confirm` of `useDialogStore` (from `@/ui/dialog.ts`) and uses `i18n`/`loadLocale` from `@/i18n` and `vuetify` from `@/ui/vuetify`.

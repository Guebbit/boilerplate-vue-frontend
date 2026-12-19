---
source: src/modules/account/tests/profile-connected-accounts.spec.ts
generated_at: 2026-12-19T06:15:51.799085+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-connected-accounts.spec.ts

## Purpose
Vitest unit spec for the `ProfileConnectedAccounts` panel. It covers the list of linked providers (label and date), the empty state, confirmed removal, and connecting a new provider through a server-issued consent URL.

## Key elements
- **Mocked stores**: `vi.mock` replaces `src/modules/account/stores/oauth-links.ts` and `src/modules/account/stores/oauth-providers.ts`.
  - `useAccountOAuthLinksStore` returns a plain object with `links`, `fetchLinks` and `unlinkProvider`.
  - `startProviderLink` forwards to the `startLink` spy.
  - `useAccountOAuthProvidersStore` returns `providers` and `fetchProviders`. The rest of the real module is kept via `importOriginal`.
- **Mocked `pinia`**: `storeToRefs` is replaced with an identity function, because the mocked stores are plain objects and not real Pinia stores.
- **Test state**: `unlinkProvider` and `startLink` are `vi.fn()` spies. `links` and `offered` are mutable module variables that the mocks read.
- **`mountPanel()`**: mounts the component with `createPinia()`, `vuetify` and `i18n`.
- **`beforeEach`**: clears the mocks. It then resets `links` to one GitHub link (`connectedAt: '2026-01-01T00:00:00.000Z'`) and `offered` to `[]`, and loads the `en` locale.
- **`ProfileConnectedAccounts` tests**:
  - Each provider is labelled the way the login buttons do (`GitHub`).
  - An empty list shows `connected-empty`.
  - Declining the confirmation does not call `unlinkProvider`.
  - Accepting it calls `unlinkProvider('github')`.
  - Two clicks before the first answer give one `confirm` call and one unlink.
- **`ProfileConnectedAccounts — connecting a provider` tests**:
  - Only offered providers that are not already connected get a button. With `['google', 'github']` offered and GitHub linked, only `Connect Google` appears.
  - Clicking connect calls `startLink('google', { continueTo: '/en/profile', locale: 'en' })`. It then calls `location.assign` with the returned URL.
  - If `startLink` rejects with an error carrying `errors[].message`, the page does not navigate. The message appears in `connected-action-error`.

## Relationships
- **`src/modules/account/components/ProfileConnectedAccounts.vue`**: the component under test. The spec drives it through its `data-test` hooks: `connected-item`, `connected-empty`, `connected-remove`, `connected-connect-<provider>` and `connected-action-error`.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at import time, before the mocks and tests.

## Notes
- Removal is gated by the dialog store's `confirm` (`useDialogStore` from `@/ui/dialog.ts`). Each test spies on it and sets the result it needs.
- The connect tests stub `location` with `vi.stubGlobal` and call `vi.unstubAllGlobals()` at the end of the test body. If an assertion fails first, the stub is not removed.
- The `links` and `offered` values are read when the mocked store factory is called. Tests therefore set them before calling `mountPanel()`.
- The spec also uses `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.

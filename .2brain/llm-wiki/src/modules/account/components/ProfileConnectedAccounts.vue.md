---
source: src/modules/account/components/ProfileConnectedAccounts.vue
source_sha256: f014b05b55ce36c959e3002cda2982aba968f828ab342dbb9bf7896648c95ca8
context_sha256: 937a6f222a18e8b181156183c84f378e9c1455a29c6a0c110096342bb5a7b69d
generated_at: 2026-12-14T10:08:33.218756+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileConnectedAccounts.vue

## Purpose
Connected-accounts panel for the profile page. It lists the OAuth sign-in providers (e.g. Google, GitHub) linked to the current account, lets the user remove each one after a confirmation, and offers "connect" buttons for offered providers not yet linked. It never asks for a password itself: sensitive actions answer a stale session with the shared step-up challenge, which the interceptor's prompt handles.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'ProfileConnectedAccounts'`, which gives the SFC a stable name for devtools and `<KeepAlive>`. It is needed because `<script setup>` cannot declare a name.
- **`links`**: the connected providers, from `useAccountOAuthLinksStore` via `storeToRefs`.
- **`offeredProviders`**: the providers the deployment offers, from `useAccountOAuthProvidersStore`.
- **`connectable`**: a computed list of offered providers that have no entry in `links`.
- **`removing` / `connecting`**: refs holding the provider currently being removed or connected. They drive per-button loading spinners.
- **`actionError`, `reportActionError`, `clearActionError`**: from `useBlockingError()`. A failed action shows in an `InlineErrorAlert` above the list while the list keeps working.
- **`handleRemove(provider)`**: wrapped in `singleFlight`.
  - Opens a `useDialogStore().confirm` dialog with the provider label and `error` colour.
  - If the user accepts, it calls `unlinkProvider`, then toasts `profile-page.connected-removed` via `addMessage`.
  - A failure goes to `reportActionError`. `removing` is reset in `finally`.
- **`handleConnect(provider)`**: calls `startProviderLink(provider, { continueTo: location.pathname, locale })`, then `location.assign(authorizeUrl)` to leave for the consent page. On failure it reports the error and clears `connecting`. It does not clear `connecting` on success, because the page navigates away.
- **`onMounted`**: fires `fetchProviders()` without awaiting it, and returns `fetchLinks()`.
- **Template**: a `v-card` (`data-test="profile-connected-accounts"`) with a title, an intro, the error alert, and then one of two views.
  - A list of links (`connected-item`) showing the provider label, a "connected since" date from `formatDateTime`, and a remove button (`connected-remove`).
  - An empty-state paragraph (`connected-empty`) when there are no links.
  - Below those, a row of connect buttons (`connected-connect-<provider>`) when `connectable` is non-empty.

## Relationships
- **`src/modules/account/stores/oauth-links.ts`**: supplies `useAccountOAuthLinksStore` (`links`, `fetchLinks`, `unlinkProvider`) and `startProviderLink`.
- **`src/modules/account/stores/oauth-providers.ts`**: supplies `useAccountOAuthProvidersStore` (`providers`, `fetchProviders`) and `providerLabel`.
- **`src/modules/account/views/Profile.vue`**: the page that hosts this panel.
- **`src/modules/account/tests/profile-connected-accounts.spec.ts`**: tests the component, presumably through the `data-test` hooks.
- **`src/modules/account/index.ts`**: the account module entry. The component's code does not show any interaction with it.
- **`src/infrastructure/utils/logger.ts`**: the component's code does not show any use of it.
- Other imports come from outside the listed neighbours: `useBlockingError`, `formatDateTime`, `singleFlight`, `useDialogStore`, `InlineErrorAlert`, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- There is deliberately no "last sign-in method" guard. The file's header says forgot-password recovers an account left with no methods, by the backend's own decision.
- The component only reads `links` in `connectable`, and `links` is declared after `connectable`. This works because the computed evaluates lazily.
- `fetchProviders` is called as `void` with an ESLint suppression, since it falls back to the providers already held.
- `handleConnect` relies on a fresh session. A stale one is answered by the shared step-up prompt, not by this component.

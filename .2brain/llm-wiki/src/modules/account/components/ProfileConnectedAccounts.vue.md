---
source: src/modules/account/components/ProfileConnectedAccounts.vue
source_sha256: 860301fa3a539f301127d7d8f0fc81840e67b6af6270ef9d5a1b91e696edcf58
context_sha256: 937a6f222a18e8b181156183c84f378e9c1455a29c6a0c110096342bb5a7b69d
generated_at: 2026-12-29T05:56:25.420885+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileConnectedAccounts.vue

## Purpose
Profile-page panel that lists the OAuth sign-in providers (e.g. Google, GitHub) linked to the current account. It lets the user remove a link after confirmation and start connecting providers the deployment offers but the account hasn't linked yet. It never asks for a password itself. Stale sessions on sensitive actions are handled by the shared step-up prompt in the interceptor.

## Key elements
- **Named `<script>` block**: sets `name: 'ProfileConnectedAccounts'` for devtools and `<KeepAlive>`, because `<script setup>` can't declare a name.
- **`connectable`** (computed): offered providers that have no entry in `links`.
- **`linksState`** (`'loading' | 'loaded' | 'failed'`): until the list read answers, the panel shows only a loading status and no buttons.
- **`loadLinks`**: a `singleFlight`-wrapped call to `fetchLinks()`. It runs on mount and on "Try again", and sets `reading`. If the retry button still has focus when the list loads, focus moves to the heading (`heading` template ref) after `nextTick`. The failed state stays visible while a retry is in flight.
- **`handleRemove(provider)`**: a `singleFlight`-wrapped call that opens a confirm dialog (`useDialogStore().confirm`, error color). If accepted, it sets `removing`, clears any action error, and calls `unlinkProvider`. Success shows a toast. Failure goes to `reportActionError`.
- **`handleConnect(provider)`**: sets `connecting`, calls `startProviderLink` with `continueTo: location.pathname` and the current `locale`, then redirects via `location.assign(authorizeUrl)`. On failure it reports the error and clears `connecting`.
- **`useBlockingError()`**: provides `actionError`, `reportActionError` and `clearActionError`. The error shows in an `InlineErrorAlert` above the list while the list keeps working.
- **Template**: a `v-card` (`data-test="profile-connected-accounts"`) containing the heading, the intro, the action error, then one of three states:
  - Loaded: a list with a remove button per row (`connected-remove`), an empty message, and connect buttons (`connected-connect-<provider>`).
  - Failed: an error alert plus a retry button.
  - Loading: a `role="status"` paragraph.
  - Rows show `providerLabel(provider)` and `formatDateTime(connectedAt)`.

## Relationships
- **`../stores/oauth-links.ts`**: supplies `useAccountOAuthLinksStore` (`links`, `fetchLinks`, `unlinkProvider`) and `startProviderLink`.
- **`../stores/oauth-providers.ts`**: supplies `useAccountOAuthProvidersStore` (`providers`, `fetchProviders`) and `providerLabel`. Providers are fetched on mount without awaiting. The code's comment says `fetchProviders` falls back to the providers already held.
- **`src/modules/account/views/Profile.vue`**: the neighbor that hosts this panel.
- **`src/modules/account/index.ts`**: listed as a graph neighbor. The file doesn't show how the two interact.
- **`src/modules/account/tests/profile-connected-accounts.spec.ts`**: the component's test. The `data-test` attributes are the hooks it relies on.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor. The file doesn't import or use it directly.
- Other dependencies: `useBlockingError`, `formatDateTime`, `singleFlight`, `useDialogStore`, `InlineErrorAlert`, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- There is deliberately no "last sign-in method" guard on removal. The module comment says forgot-password recovery covers an account left with no method, by the backend's own decision.
- Per-item loading flags (`removing`, `connecting`) make only the clicked button spin.
- `connecting` is cleared only on failure. On success the page navigates away to the provider.
- After the OAuth callback the user returns to the same page (`continueTo`) with the provider linked.

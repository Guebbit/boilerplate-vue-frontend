---
source: src/modules/account/views/OAuthCallback.vue
source_sha256: 64207674c9322a7d65c8505d8c81c4ee34f01ff69fcbcd4ee754534d7fe568e4
context_sha256: 87a2905ca74ec48d33463013fcc8dfa86251b34cc93bcf826e62bd6981122f69
generated_at: 2026-12-14T10:34:15.066700+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/OAuthCallback.vue

## Purpose
Landing page for the OAuth redirect chain, covering both sign-in and a signed-in account connecting a provider (`?linked=<provider>`). The session has already been restored by `tryRestoreAuth` in the router's global guard before this view mounts. The view only decides where to go next, or shows a translated error with a link back to `/login`.

## Key elements
- **Named script block**: `export default { name: 'OAuthCallbackPage' }` gives the SFC a stable name for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`errorMessage`** (computed): reads `route.query.error`. Codes in `OAUTH_CALLBACK_ERRORS` map to `oauth.callback-page.error-<code>`. Unknown codes fall back to `provider_error`. It is `undefined` when there is no `error` query.
- **`isMethodSummaryList`**: type guard for `TwoFactorMethodSummary[]`. It checks only the required fields `method` (string) and `delivers` (boolean).
- **`oauthChallenge`** (computed): active when `?mfaRequired=1` and `expiresAt` and `methods` are strings. `methods` is parsed with `parseJsonSafe` and validated. `defaultMethod` is included if present. It is `undefined` if anything is malformed.
- **`oauthDeletion`** (computed): active when `?deletionPending=1` with string `purgeAt` and `expiresAt`. Otherwise `undefined`.
- **`onMounted`** routing, in order:
  1. If there is an error, do nothing; the error card stays up.
  2. If `?linked` is a string, show a toast via `addMessage` with `providerLabel(...)`, then call `redirectAfterLogin()`.
  3. If `oauthDeletion` is set, call `useAccountDeletionRestoreStore().beginOAuth(...)` and push to `AccountRestoreChallenge`.
  4. If `oauthChallenge` is set, call `useAccountTwoFactorStore().beginOAuthChallenge(...)` and push to `TwoFactorChallenge`.
  5. Otherwise call `redirectAfterLogin()`.
- **Template**: with an error, a `v-card` shows the message and a `RouterLink` to `Login`. Otherwise it shows an indeterminate `v-progress-circular` spinner.

## Relationships
- `src/modules/account/stores/oauth-providers.ts`: supplies `OAUTH_CALLBACK_ERRORS` (the closed set of error codes) and `providerLabel` (display name for the linked-provider toast).
- `src/modules/account/stores/two-factor.ts`: `beginOAuthChallenge` receives the challenge metadata parsed from the query before navigating to `TwoFactorChallenge`.
- `src/modules/account/stores/deletion-restore.ts`: `beginOAuth` receives `{ purgeAt, expiresAt }` before navigating to `AccountRestoreChallenge`.
- `src/modules/account/composables/use-post-login-redirect.ts`: `redirectAfterLogin` handles the plain-success and linked cases. It applies the same `?continue=` handling and saved-locale preference as the password login step.
- `src/modules/account/tests/oauth-callback-view.spec.ts`: the spec for this view.

## Notes
- The 2FA challenge token and the deletion claim check are not in the URL. They travel in httpOnly cookies that only the backend reads, so the follow-up `POST`s need no token from this view.
- The query strings are written by the paired backend's OAuth config (`oauthFrontendMfaCallbackUrl`, `oauthFrontendDeletionCallbackUrl`), not by this repository.
- A malformed `methods` value is treated as no challenge, so the view falls through to the plain success redirect.
- The deletion check runs before the 2FA check, so `?deletionPending=1` takes precedence over `?mfaRequired=1`.
- Navigations are fire-and-forget (`void`). Failures surface through `router.onError`.
- Both challenge redirects forward `?continue=`. They build their targets with `routerLinkI18n`.

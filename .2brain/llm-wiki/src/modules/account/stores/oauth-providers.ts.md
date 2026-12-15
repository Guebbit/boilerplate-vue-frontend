---
source: src/modules/account/stores/oauth-providers.ts
source_sha256: 14dd07e718be2f3db91c528a7575d20d3535245d5ed2afdcecc54dea9ffbe56d
context_sha256: ceb1b0ab52df55f0c3fc960235a1e8a8f79a2eaa3523e6f71adba3423dec04f8
generated_at: 2026-12-14T10:15:15.356560+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/oauth-providers.ts

## Purpose
Pinia store holding the list of enabled OAuth providers for this deployment, plus pure helpers for rendering one login button per provider. The list is a deployment fact rather than per-visitor state, so it is fetched once and reused instead of refetched on every mount.

## Key elements
- `useAccountOAuthProvidersStore` — Pinia store (`'account-oauth-providers'`, Composition API). Exposes `providers` (`string[]`, empty until loaded), `loading`, and `fetchProviders`.
- `fetchProviders()` — loads the provider list once via `loadConfig()` and reads `config.oauthProviders`. Once `loaded` is true, later calls resolve immediately with the cached list. Goes through the toolkit's `fetchAny` (from `useStructureRestApi`, with `resourceKey: 'account-oauth-providers'` and the shared `queryClient`).
- `oauthStartUrl(provider, { continueTo?, locale? })` — builds the backend start-login URL: `<axios baseURL>/account/oauth/<provider>` plus an optional `?continue=…&locale=…`. Empty or undefined options are dropped.
- `providerLabel(provider)` — display name: an override from `PROVIDER_LABELS` (currently only `github` → `GitHub`), otherwise the key with its first letter capitalized.
- `OAUTH_CALLBACK_ERRORS` — the closed set of `?error=` codes the backend's OAuth callback redirects with, taken from `REDIRECT_QUERY_ENUMS.completeOAuthLogin.error` in `@api/routes`.

## Relationships
- Imports `StartOAuthLoginParams` from `@types` and `REDIRECT_QUERY_ENUMS` from `@api/routes`, plus the shared `queryClient`.
- Of the listed neighbors, `OAuthButtons.vue`, `ProfileConnectedAccounts.vue`, `OAuthCallback.vue`, `index.ts` and `oauth.spec.ts` sit in the same module, but this file doesn't show how each uses it. `OAuthCallback.vue` is the natural place for `OAUTH_CALLBACK_ERRORS`, since the doc says a view must not import the contract tables itself.

## Notes
- Failures in `fetchProviders` are swallowed (no toast) and resolve with the current `providers`. `loaded` stays `false`, so the next mount retries instead of caching a transient failure as "no providers". An empty list renders no buttons.
- If `loadConfig()` returns a falsy value, the store likewise stays unloaded and returns the current `providers`.
- `oauthStartUrl` builds the query by hand. It must be a real top-level browser navigation, not an API call. The params object is typed `satisfies StartOAuthLoginParams`, so a renamed param breaks the build.
- The base URL comes from `instance.defaults.baseURL`, not `import.meta.env`, so it follows the e2e runner's runtime `__APP_CONFIG` override.
- `continueTo` is expected to be a same-origin path. The doc says the check is `isSameOriginPath` in `src/infrastructure/utils/same-origin-path.ts`, but this file does not perform it.

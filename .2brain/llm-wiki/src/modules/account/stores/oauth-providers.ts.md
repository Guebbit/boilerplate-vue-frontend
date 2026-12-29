---
source: src/modules/account/stores/oauth-providers.ts
source_sha256: 6a0633182d0a660998e56289f7db2e9d98635522d2d9efaf94969567722844c5
context_sha256: ceb1b0ab52df55f0c3fc960235a1e8a8f79a2eaa3523e6f71adba3423dec04f8
generated_at: 2026-12-29T05:59:27.404267+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/oauth-providers.ts

## Purpose
Pinia store (Composition API) holding the list of enabled OAuth providers, plus pure helpers for rendering login buttons. The list is a deployment-wide fact rather than per-visitor state, so it is fetched once and cached instead of refetched on every mount.

## Key elements
- `OAUTH_CALLBACK_ERRORS` – the closed set of `?error=` codes the backend's OAuth callback redirects with, read from the contract (`REDIRECT_QUERY_ENUMS.completeOAuthLogin.error`). It is exported here so components don't import the contract tables directly.
- `providerLabel(provider)` – returns the display name. It uses an override from `PROVIDER_LABELS` (currently only `github` → `GitHub`) and otherwise capitalizes the registry key.
- `oauthStartUrl(provider, { continueTo?, locale? })` – builds the backend start-login URL as `<axios baseURL>/account/oauth/<provider>[?continue=…&locale=…]`. Empty or undefined options are dropped from the query.
- `useAccountOAuthProvidersStore` – store id `account-oauth-providers`. It exposes:
  - `providers` – a ref of provider names, empty until loaded.
  - `loading` – the loading flag from `useStructureRestApi`.
  - `fetchProviders()` – loads the list once. After a successful load, later calls resolve with the cached list.

## Relationships
- `OAuthButtons.vue`, `ProfileConnectedAccounts.vue` and `OAuthCallback.vue` are the likely consumers of the store and helpers. The file's own docs name `Login.vue`/`Signup.vue` as the button renderers. The file shows no direct link to those three, so check them for the actual imports.
- `src/modules/account/index.ts` and `tests/oauth.spec.ts` sit in the same module. The file shows no direct interaction with either.
- Depends on `loadConfig` (`@/infrastructure/config.ts`) as the source of `config.oauthProviders`. It uses the axios `instance` for `baseURL`, `queryClient` and `useStructureRestApi` from `@guebbit/vue-toolkit`, and the `StartOAuthLoginParams` type and `REDIRECT_QUERY_ENUMS` from the API contract.

## Notes
- `oauthStartUrl` builds the URL by hand because the login needs a real top-level browser navigation, not an API call or a `RouterLink`. The `satisfies StartOAuthLoginParams` check means a renamed contract param breaks the build.
- The URL prefix comes from `instance.defaults.baseURL`, not `import.meta.env`, so it follows the runtime `__APP_CONFIG` override used by the e2e shard runner.
- `fetchProviders` swallows errors and shows no toast. It also leaves `loaded` false when the config read fails or returns nothing, so the next mount retries instead of caching "no providers".
- An empty list means no provider is configured, and the UI should render no buttons.
- `continueTo` is expected to be a same-origin path. The validation lives in `isSameOriginPath` (`infrastructure/utils/same-origin-path.ts`), not in this file.

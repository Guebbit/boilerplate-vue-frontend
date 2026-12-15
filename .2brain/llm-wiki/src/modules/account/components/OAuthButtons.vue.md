---
source: src/modules/account/components/OAuthButtons.vue
generated_at: 2026-12-14T10:07:38.195765+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/OAuthButtons.vue

## Purpose
The shared "Continue with <provider>" block used by the Login and Signup views. It renders a divider, one button per enabled OAuth provider, and a terms/privacy notice. A first sign-in with a provider creates the account, so the notice is where the terms are shown to the visitor (the backend records the acceptance when it creates the account). It renders nothing when no provider is enabled.

## Key elements
- `useAccountOAuthProvidersStore()` / `providers` (via `storeToRefs`): the list of enabled providers. `fetchProviders()` is called on setup (`void`, fire-and-forget).
- `continueTo` (computed): `route.query.continue`, only if `isSameOriginPath` accepts it, otherwise `undefined`.
- `privacyLink` (computed): `localizedLinkIfRouted(router, 'StaticPrivacy')`. It is `undefined` when the build has no `site` module.
- Template:
  - A `v-btn` per provider, with `data-test="oauth-<provider>"`. Its `href` comes from `oauthStartUrl(provider, { continueTo, locale })`, and its label is `oauth.continue-with` with `providerLabel(provider)`.
  - An `i18n-t` notice (`oauth.text-terms-notice`, `data-test="oauth-terms-notice"`) with `terms` and `privacy` slots that hold `RouterLink`s.

## Relationships
- `src/modules/account/stores/oauth-providers.ts`: supplies `useAccountOAuthProvidersStore`, `oauthStartUrl` and `providerLabel`. The store's own docs explain why a later mount doesn't trigger a second fetch.
- `src/modules/account/views/Login.vue` and `src/modules/account/views/Signup.vue`: the consumers that share this block.
- `src/modules/account/tests/oauth-buttons.spec.ts`: the component's tests. The `data-test` attributes are the likely hooks.
- `src/modules/account/index.ts`: listed as a graph neighbor, but this file doesn't import it directly.

## Notes
- The buttons use `v-btn`'s `href` so they render as real `<a href>` elements. The OAuth redirect needs a genuine top-level navigation, which a `RouterLink` or click handler can't provide.
- The terms link is always a `RouterLink` to `StaticTerms`, built with `routerLinkI18n` from `@/i18n/router-link.ts`. The privacy link is only a link if the router has a `StaticPrivacy` route. Otherwise the title is shown as plain text, because `site` is not a dependency of this module.
- Only a same-origin `?continue=` (checked with `isSameOriginPath`) is forwarded onto the OAuth start URL, so the provider round trip ends where a plain login would have.
- The current `locale` is also passed to `oauthStartUrl`.

---
source: src/modules/account/components/OAuthButtons.vue
source_sha256: 4081374b889c0fb30db2b1c95d0f2a4a7ddd8efeb5c8b0dc9fc2623d23af1b2d
context_sha256: 0f1a1dd7e39794c2a4b78b4447872281586f0db907d93a00ffa87120006c7821
generated_at: 2026-12-29T05:56:14.498156+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/OAuthButtons.vue

## Purpose
The shared "Continue with <provider>" block used by the Login and Signup views. It renders a divider, one button per enabled OAuth provider, and a notice linking the terms and privacy pages. A first sign-in with a provider creates the account, so the notice is where the terms are shown to the visitor. The backend stamps the acceptance when it creates that account. The component renders nothing when no provider is enabled.

## Key elements
- **`oauthProviders`**: a ref from `storeToRefs(useAccountOAuthProvidersStore())`. It lists the enabled providers and decides whether anything renders (`v-if` on length > 0).
- **`fetchProviders()`**: called once on setup, fire-and-forget (`void`). The eslint-disable comment says it falls back to the providers already held. The store's own doc explains why a later mount is a no-op.
- **`continueTo`**: a computed that returns `route.query.continue` only if `isSameOriginPath` accepts it, and `undefined` otherwise. It is forwarded onto the OAuth start URL so the provider round trip ends where a plain login would have.
- **`privacyLink`**: a computed from `localizedLinkIfRouted(router, 'StaticPrivacy')`. It is `undefined` when the build has no `site` module.
- **Provider buttons**: `v-btn` elements with `:href="oauthStartUrl(provider, { continueTo, locale })"` and `data-test="oauth-<provider>"`. The label comes from the i18n key `oauth.continue-with` with `providerLabel(provider)`.
- **Terms notice**: `<i18n-t keypath="oauth.text-terms-notice">` with `data-test="oauth-terms-notice"`. It has `#terms` and `#privacy` slots, each a `RouterLink` that opens in a new tab with `rel="noopener"`.

## Relationships
- **`../stores/oauth-providers.ts`**: supplies `useAccountOAuthProvidersStore`, `oauthStartUrl` and `providerLabel`.
- **`views/Login.vue` and `views/Signup.vue`**: the consumers of this block.
- **`tests/oauth-buttons.spec.ts`**: the test spec for the component. The `data-test` attributes (`oauth-<provider>`, `oauth-terms-notice`) are the hooks it can target.
- **`src/modules/account/index.ts`**: a graph neighbor. This file shows no direct interaction with it.
- **Outside the account module**: `isSameOriginPath`, `routerLinkI18n` and `localizedLinkIfRouted`, from `@/infrastructure`, `@/i18n` and `@/kernel`.

## Notes
- The buttons are real `<a href>` links through `v-btn`'s `href` prop, not router links or click handlers. The redirect flow needs a genuine top-level navigation.
- The `site` module is not a dependency, so the privacy link is looked up through the router. Without it, the privacy title is plain text. The terms link uses `routerLinkI18n({ name: 'StaticTerms' })` directly and has no such fallback.
- The `?continue=` value is forwarded only when it passes the same-origin check, and the current `locale` is passed to the start URL too.

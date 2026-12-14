---
source: src/app/router/index.ts
source_sha256: cfb594e1b4fb166cdf7b2599f221c6f3d15b7d8d84a75c93a5aaf20de0ee67fa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:04:26.832543+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/index.ts

## Purpose
Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so this file names no domain. It also defines the shell's own routes (Home, Error), the redirects and catch-alls, scroll behavior, and the navigation error handler. Guards restore the session, enforce `meta.access` and sync the i18n locale. `afterEach` sets the tab title, the a11y announcement and focus.

## Key elements
- `moduleRoutes`: `collectModuleRoutes(enabledModules)`. It rejects modules that share a name or path.
- `shellChildRoutes`: the shell's own children of `/:locale`.
  - `Home` has an empty path and a lazy `Home.vue`.
  - `Error` has the path `error/:status/:message?`, a lazy `Error.vue`, `props: true`, and `meta` of `customHero` and `centered`.
- `assertUniqueRoutes([...shellChildRoutes, ...moduleRoutes])`: runs at import time, so a name or path collision between shell and module routes fails the build.
- `appName`: from `brandName()`. It is the suffix of every tab title, and stands alone for routes with no title.
- `prefersReducedMotion()`: reads `prefers-reduced-motion` on each call.
- `localeLessRedirects`: for each first path segment the app actually serves, `/<segment>/:rest(.*)*` redirects to `/<defaultLocale><fullPath>`.
- `anchorOffset()`: the document's computed `scroll-padding-top` in px, or 0.
- `router`: created with `createWebHistory(import.meta.env.BASE_URL)`. Its routes, in order:
  - `/` redirects to `Home` in the default locale.
  - `/oauth/callback` redirects via `oauthCallbackLocation(to.query)`.
  - `...localeLessRedirects`.
  - `/:locale`, with a `RouterView` component and a single child with an empty path. That child lazy-loads `LayoutDefault.vue` and holds the shell routes, the module routes and a `:catchAll(.*)` redirect to the `Error` 404.
  - A top-level `/:catchAll(.*)` redirect to the `Error` 404 in the default locale.
- `scrollBehavior`:
  - A saved position is restored.
  - A hash anchor waits via `waitForAnchor`, then scrolls to the element offset by `anchorOffset()`.
  - A query-only change keeps the viewport.
  - Anything else goes to the top.
  - Behavior is `smooth` unless reduced motion is requested.
- `registerStaleDeployRecovery(globalThis)`: runs once at module load.
- `router.onError`: reports the error to the observability store inside a try/catch that ignores failures. It then calls `recoverFromStaleDeploy` for stale-chunk errors. The handler is truncated in the visible source, so its remaining redirect logic is not covered here.

## Relationships
No dependency-graph neighbors were provided. Imports visible in the file:
- `@/kernel/registry` supplies `collectModuleRoutes` and `assertUniqueRoutes`.
- `@/modules` supplies `enabledModules`.
- `@/app/guards/*` supplies `localeChoice`, `tryRestoreAuth` and `enforceRouteAccess`.
- `@/app/router/*` helpers supply:
  - `oauth-callback`: `oauthCallbackLocation`.
  - `navigation`: `readLocaleParameter` and `signInLocation`.
  - `announcer`: `announceRouteChange`, `requestMainFocus` and `consumeMainFocus`.
  - `anchor`: `waitForAnchor`.
  - `stale-deploy`: `registerStaleDeployRecovery`, `recoverFromStaleDeploy` and `clearStaleDeployMark`.
- `@/i18n` supplies `getDefaultLocale` and `translate`.

## Notes
- Enabling or dropping a domain happens in that module's folder plus `npm run regenerate`. This file does not change.
- Module-to-sibling coupling is enforced by the generated `moduleCouplingRules` in `eslint.config.ts`, so it fails at lint time rather than here.
- The `localeLessRedirects` entries must stay ahead of `/:locale`. Otherwise `notes` would be read as an unsupported locale and the visitor would land on Home with the path lost. Only served segments get a redirect, so `/nonsense` is still treated as an unsupported locale.
- `LayoutDefault.vue` is lazy-loaded on purpose, to keep the nav, banners and dialog hosts out of the entry chunk (`entry-chunk-budget.spec.ts`).
- Use Vite's `BASE_URL` for history, not `VITE_APP_BASE_URL`, which vue-router would treat as a full origin.
- `onError` uses its `to` argument rather than `router.currentRoute`, because an aborted navigation leaves `currentRoute` on the page being left.
- `scrollBehavior` carries an `eslint-disable` for the `@typescript-eslint/no-deprecated` rule, because vue-router 5.4 deprecates it in favour of the experimental ScrollRestoration. Migrating is noted as a follow-up.

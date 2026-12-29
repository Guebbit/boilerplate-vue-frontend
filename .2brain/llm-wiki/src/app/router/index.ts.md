---
source: src/app/router/index.ts
source_sha256: 1b08e7fc21b68e9bd82a6891d17a9c29ecc171e082ced80c1c67604400c2fd25
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:06:30.404421+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/index.ts

## Purpose
Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so this file names no domain. It also installs the guards and navigation hooks that restore the session, enforce `meta.access`, sync the i18n locale, and set the tab title, a11y announcement and focus after navigation.

## Key elements
- `moduleRoutes`: the result of `collectModuleRoutes(enabledModules)`, which merges in the routes from every enabled module.
- `shellChildRoutes`: the shell's own child routes, `Home` (empty path) and `Error` (`error/:status/:message?`). Both are lazy-loaded. `Error` sets `customHero` and `centered` in its meta.
- `assertUniqueRoutes([...shellChildRoutes, ...moduleRoutes])`: runs at import time, so a name or path collision between a module and the shell fails the build instead of silently dropping a route.
- `appName`: from `brandName()`. It follows every page title in the browser tab, and stands alone on routes with no title.
- `prefersReducedMotion()`: reads `matchMedia('(prefers-reduced-motion: reduce)')` on each call.
- `localeLessRedirects`: one redirect for each distinct first path segment the app serves (`/notes`, `/notes/42`). Each sends the visitor to the same address under the default locale. They are declared ahead of `/:locale`, so an unknown segment like `/nonsense` is still treated as an unsupported locale.
- `anchorOffset()`: reads the root element's computed `scroll-padding-top` in px, and returns `0` if none is set.
- `router`: created with `createWebHistory(import.meta.env.BASE_URL)`.
  - **Route table:**
    - `/` redirects to `Home` under the default locale.
    - `/oauth/callback` redirects via `oauthCallbackLocation(to.query)`.
    - The locale-less redirects come next.
    - `/:locale` renders `RouterView`, with a single empty-path child that lazy-loads `LayoutDefault.vue`. That layout holds the shell routes, the module routes and a `:catchAll(.*)` redirect to `Error` (404, `error-page.not-found`).
    - A top-level `/:catchAll(.*)` does the same 404 redirect under the default locale.
  - **`scrollBehavior`:**
    - It restores the saved position on back/forward.
    - For an anchor hash, it waits for the element with `waitForAnchor` and scrolls to it offset by `anchorOffset()`.
    - It leaves the viewport alone when only the query changes (`to.path === from.path`).
    - Otherwise it scrolls to the top.
    - Smooth scrolling is used unless reduced motion is requested.
- `registerStaleDeployRecovery(globalThis)`: called once at module load, so it is armed before the first lazy route import can fail.
- `router.onError`: reports the error to the observability store inside a try/catch, so a reporting failure never aborts navigation. It then handles stale-deploy chunk errors and redirects using the `to` of the failed navigation. The visible content stops partway through this handler, so the rest of its behavior is not covered here.

## Relationships
- **`@/kernel/registry`**: provides `collectModuleRoutes` and `assertUniqueRoutes`.
- **`@/modules`**: provides `enabledModules`, the source of the domain routes.
- **`@/app/guards/authentications.ts`**: provides `tryRestoreAuth` and `enforceRouteAccess`, the session and access guards.
- **`@/app/guards/locale-choice`**: provides `localeChoice`, imported for the locale sync.
- **`@/i18n`**: provides `getDefaultLocale` and `translate`.
- **`@/app/router/oauth-callback.ts`, `navigation.ts`, `announcer.ts`, `anchor.ts`, `stale-deploy.ts`**: router helpers for OAuth redirect building, locale and sign-in location helpers, route-change announcement and focus, anchor waiting, and stale-deploy recovery.
- **`@/infrastructure/observability/store.ts`**: used by `onError` to capture exceptions.
- **`@/infrastructure/http/interceptors.ts` (`countPageChange`, `pageOf`) and `reauth-prompt.ts`**: imported for use in navigation handling.
- **`@/infrastructure/utils/use-link-token.ts`**: provides `isAnchorHash`.
- **`@/app/utils/branding.ts`, `error-messages.ts`, `@/infrastructure/utils/logger.ts`**: imported for the tab title, error-message handling and logging.
- **Graph neighbors**: none are recorded for this file.

## Notes
- Use `import.meta.env.BASE_URL` for history, not `VITE_APP_BASE_URL`, which vue-router would treat as a full origin.
- `scrollBehavior` is marked with an eslint-disable for deprecation in vue-router 5.4. A follow-up is to move to vue-router's ScrollRestoration API.
- `LayoutDefault.vue` is lazy-loaded on purpose, to keep the nav, banners and dialog hosts out of the entry chunk (see `entry-chunk-budget.spec.ts`).
- Module coupling is enforced by the generated ESLint `moduleCouplingRules`, not here. `collectModuleRoutes` rejects duplicate module names or paths, and `assertUniqueRoutes` extends that check to the shell's routes.
- Enabling or dropping a domain is done by changing its folder and running `npm run regenerate`. Nothing in this file changes.
- `shellChildRoutes` is a separate constant so the router spec can reuse it for its "app + module" duplicate-route cases.

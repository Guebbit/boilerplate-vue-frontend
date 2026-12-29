---
source: src/app/router/index.ts
source_sha256: 1b08e7fc21b68e9bd82a6891d17a9c29ecc171e082ced80c1c67604400c2fd25
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:50:40.428704+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/index.ts

## Purpose
Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so the file names no domain. It also installs the guards and hooks that restore the session, enforce route access, sync the i18n locale, and set the tab title, the a11y announcement and focus after navigation.

## Key elements
- `moduleRoutes`: the result of `collectModuleRoutes(enabledModules)`, which gathers routes from the enabled modules.
- `shellChildRoutes`: the shell's own routes under `/:locale`, `Home` (`''`) and `Error` (`error/:status/:message?`). Both are lazy-loaded. `Error` sets `customHero` and `centered` in its meta.
- `assertUniqueRoutes([...shellChildRoutes, ...moduleRoutes])`: runs at import time, before `createRouter`. A name or path collision between a module and the shell (or a sibling) fails the build instead of silently dropping a route.
- `appName`: from `brandName()`. It follows every page title in the browser tab and stands alone on a route with no title.
- `prefersReducedMotion()`: reads `matchMedia('(prefers-reduced-motion: reduce)')` on each call.
- `localeLessRedirects`: one redirect per first path segment the app actually serves (for example `/notes/...`), sent to the same address under `getDefaultLocale()`. Without them, `/:locale` would read `notes` as an unsupported locale.
- `anchorOffset()`: reads the root element's computed `scroll-padding-top`, or `0`. Anchor scrolling uses it so a hash target is not hidden under the app bar or a notice.
- `router`: created with `createWebHistory(import.meta.env.BASE_URL)`.
  - **`scrollBehavior`**:
    - Back/forward restores the saved position.
    - Anchor hashes wait for the element via `waitForAnchor`, then scroll to it with `anchorOffset()`.
    - A query-only change (same path) keeps the position.
    - Anything else scrolls to the top.
    - Scrolling is smooth unless reduced motion is preferred.
  - **Route table**:
    - `/` redirects to `Home` under the default locale.
    - `/oauth/callback` redirects via `oauthCallbackLocation(to.query)`. It sits outside `/:locale` because the backend's redirect URL carries no locale.
    - The locale-less redirects.
    - `/:locale`, rendered with `RouterView`, has a single empty-path child that lazy-loads `LayoutDefault.vue`. That child holds `shellChildRoutes`, `moduleRoutes` and a `:catchAll(.*)` redirect to `Error` with status 404 and `error-page.not-found`.
    - A top-level `/:catchAll(.*)` does the same under the default locale.
- `registerStaleDeployRecovery(globalThis)`: called once at module load, so it is armed before the first lazy route import can fail. The reload itself happens in `onError`.
- `router.onError(...)`: reports the error to `useObservabilityStore().captureException`, wrapped in a try/catch so observability failures never abort a navigation. It then handles stale-deploy chunk errors and redirects using the error's `status` and the target route `to`. The visible content cuts off partway through this handler.

## Relationships
- `@/kernel/registry` provides `collectModuleRoutes` and `assertUniqueRoutes`. `@/modules` provides `enabledModules`.
- Guards come from `@/app/guards/authentications.ts` (`tryRestoreAuth`, `enforceRouteAccess`) and `@/app/guards/locale-choice` (`localeChoice`).
- `@/app/router/` siblings:
  - `oauth-callback.ts`: builds the OAuth redirect location.
  - `navigation.ts`: `readLocaleParameter` and `signInLocation`.
  - `announcer.ts`: `announceRouteChange`, `requestMainFocus` and `consumeMainFocus`.
  - `anchor.ts`: `waitForAnchor`.
  - `stale-deploy.ts`: stale-deploy recovery.
- `@/i18n` provides `getDefaultLocale` and `translate`.
- `@/app/utils/error-messages.ts` provides `GENERIC_ERROR_KEY` and `isKnownErrorMessage`. `@/app/utils/branding.ts` provides `brandName`.
- `@/infrastructure/*` provides the observability store, `countPageChange` and `pageOf` (HTTP interceptors), the reauth prompt store, `logger`, and `isAnchorHash`.
- Views and layouts, `Home.vue`, `Error.vue` and `LayoutDefault.vue`, are lazy-imported.

## Notes
- Adding or removing a domain does not touch this file. It is done through the module folder and `npm run regenerate`.
- `LayoutDefault.vue` is lazy-loaded on purpose, to keep the nav, banners and dialog hosts out of the entry chunk (the budget is enforced by `entry-chunk-budget.spec.ts`).
- The `history` option uses Vite's `BASE_URL`, not `VITE_APP_BASE_URL`, which vue-router would treat as a full origin.
- `scrollBehavior` carries an `eslint-disable` for the `@typescript-eslint/no-deprecated` rule. vue-router 5.4 deprecates it in favour of an experimental ScrollRestoration API, and a follow-up migration is noted.
- `onError` must use `to`, not `router.currentRoute`. The failed navigation never committed, so `currentRoute` is still the page being left.
- Locale-less redirects are declared ahead of `/:locale`, and only for segments the app really serves. A path like `/nonsense` is still treated as an unsupported locale.

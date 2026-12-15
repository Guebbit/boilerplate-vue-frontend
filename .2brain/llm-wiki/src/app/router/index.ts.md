---
source: src/app/router/index.ts
source_sha256: cfb594e1b4fb166cdf7b2599f221c6f3d15b7d8d84a75c93a5aaf20de0ee67fa
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:52:22.175811+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/index.ts

## Purpose
Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route comes from enabled modules through the kernel registry, so the file names no domain. Navigation guards restore the session, enforce `meta.access` and sync the i18n locale. `afterEach` sets the tab title, the a11y announcement and focus.

## Key elements
- `moduleRoutes`: `collectModuleRoutes(enabledModules)`, the routes contributed by enabled modules.
- `shellChildRoutes`: the shell's own routes under `/:locale`.
  - `Home` (path `''`, lazy `Home.vue`).
  - `Error` (`error/:status/:message?`, lazy `Error.vue`, props enabled, `customHero` and `centered` meta).
- `assertUniqueRoutes([...shellChildRoutes, ...moduleRoutes])`: runs at import time, so a name or path collision between a module and the shell fails the build.
- `appName`: from `brandName()`. It follows every page title in the tab and stands alone when a route has no title.
- `prefersReducedMotion()`: reads `matchMedia('(prefers-reduced-motion: reduce)')` on each call.
- `localeLessRedirects`: one redirect per first path segment the app serves (`/notes/...` becomes `/<defaultLocale>/notes/...`). They are declared before `/:locale`, so an unknown segment such as `/nonsense` is still read as an unsupported locale.
- `anchorOffset()`: reads the document's `scroll-padding-top` (the app bar height) so anchor scrolls don't land under the bar.
- `router`: created with `createWebHistory(import.meta.env.BASE_URL)`. Its routes are:
  - `/` redirects to `Home` in the default locale.
  - `/oauth/callback` redirects through `oauthCallbackLocation(to.query)`. It sits outside `/:locale` because the backend redirect carries no locale.
  - `localeLessRedirects`.
  - `/:locale` (`RouterView`) with an empty-path child that lazily loads `LayoutDefault.vue`. Its children are the shell routes, the module routes and a `:catchAll(.*)` redirect to `Error` with status 404.
  - A top-level `/:catchAll(.*)` redirect to the 404 `Error` page in the default locale.
- `scrollBehavior`:
  - A saved position is restored.
  - An anchor hash waits for its element via `waitForAnchor`, then scrolls to it with the offset.
  - A query-only change returns `false`, so the position is kept.
  - Anything else scrolls to the top.
  - Smooth scrolling is used unless reduced motion is requested.
- `registerStaleDeployRecovery(globalThis)`: called once at module load, before the first lazy import can fail.
- `router.onError`: reports the error to the observability store (`captureException`, wrapped in a try/catch so reporting never aborts navigation). It then tries `recoverFromStaleDeploy`, and the redirect logic is driven by the error's numeric `status` and the failed `to` route. The handler is cut off in the source I was given, so the rest is not described here.

## Relationships
The dependency graph lists no neighbors for this file, so there are no graph-recorded interactions to describe.

## Notes
- Enabling or dropping a domain is a matter of its folder plus `npm run regenerate`. Nothing in this file changes.
- Module-to-module coupling is checked by the generated `moduleCouplingRules` in `eslint.config.ts`, at lint time rather than here.
- `LayoutDefault` is lazy on purpose, to keep the nav, banners and dialog hosts out of the entry chunk (see `entry-chunk-budget.spec.ts`).
- The history base comes from Vite's `BASE_URL`, not `VITE_APP_BASE_URL`, which vue-router would treat as a full origin.
- `onError` uses `to`, not `router.currentRoute`, because an aborted navigation leaves `currentRoute` on the page being left.
- `scrollBehavior` carries an eslint-disable for a `@typescript-eslint/no-deprecated` warning. vue-router 5.4 deprecates it in favour of the experimental ScrollRestoration API, and moving to that API is a noted follow-up.

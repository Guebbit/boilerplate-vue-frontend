---
source: tests/unit/app/layout-default.spec.ts
source_sha256: 756c802795fad02e4546c7bce5a21402e4654b0e54616e4d12140320805e92de
context_sha256: 3c35ef05b82f0ecc659d558d2c7fb03137dbb2a355c455fe1dbab9e5481c20b1
generated_at: 2026-12-24T23:50:29.270036+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/layout-default.spec.ts

## Purpose
Vitest unit spec for `LayoutDefault.vue`, the single layout shell the router mounts for every route. It checks that the layout reads hero title, opt-out and centering from the matched route's `meta`, and that it handles session expiry, footer links, the privacy-choices link and module-contributed slots. The chrome components are stubbed, because their own specs already cover them.

## Key elements
- `leaf(text)`: trivial component, so `<RouterView />` has something to render.
- `router`: memory-history router with `/plain`, `/custom` (`customHero`, `centered`), `/no-title`, plus one route per `STATIC_PAGES` entry. The static routes let the footer's `RouterLink`s resolve.
- `CHROME_STUBS`: stubs `AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner` and `DialogHost`.
- `mountLayout(slots, usedRouter)`: mounts `LayoutDefault` with the real Vuetify, i18n and router. It provides `slots` under `SLOTS_KEY`.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- Test groups:
  - **hero**: renders the translated title as `h1`. No `h1` when `customHero` is set or when the route has no title.
  - **matched view**: renders the matched route. Adds `min-h-[60dvh]` only for `centered` routes.
  - **session that died on its own**: bumping `useSessionStore().expiredSignal` shows the "session has expired" notification. It also calls `router.replace` with the current path and query and `force: true`. An explicit logout (`signOutForTest`) does not trigger a replace.
  - **footer links**: shows the Legal notice link. A router with only the `terms` route yields only a "Terms of service" link.
  - **privacy choices link**: `[data-test="privacy-choices-link"]` is absent when `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` are empty. When Umami is configured, clicking it reopens the consent banner (`promptOpen` becomes true) for a visitor who already answered.
  - **module contributions**: `app-banners`, `app-dialogs` and `app-footer` slot components render, and the footer one renders inside `<footer>`. With no slots, nothing extra renders. The check is a count difference of exactly 2 elements.
- A later section (partly visible) defines `built` counters, `TypedLeaf`, `DirtyStaff` and `pagesRouter()`. `DirtyStaff` is guarded by the real `useLeaveGuard(ref(true), () => session.isAuth)`. This section appears to set up tests of leaving or keeping pages under the layout. `NOTES` models a `readAll Note` permission for the staff route.

## Relationships
- `tests/support/unit/fake-session.ts`: provides `signInForTest` and `signOutForTest`, which the spec uses to drive session state.
- `tests/support/stub.ts`: provides `asStub`.
- `scripts/audit/unused-locale-keys/scan.ts`: no direct interaction is visible in this file's content.

## Notes
- Tests return promises (`router.push(...).then(...)`) instead of using `async`/`await`.
- The shared module-level `router` keeps its state across tests, and each test pushes its own route first. `vi.spyOn(router, 'replace')` is used without a visible restore.
- `vi.stubEnv` controls the analytics configuration for the privacy-link tests.
- The footer cross-links static pages by route name. Any router the layout mounts under must declare those routes, or it must be limited to a subset, as the "only the prose pages this build routes" test shows.

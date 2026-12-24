---
source: tests/unit/app/layout-default.spec.ts
source_sha256: 756c802795fad02e4546c7bce5a21402e4654b0e54616e4d12140320805e92de
context_sha256: 3c35ef05b82f0ecc659d558d2c7fb03137dbb2a355c455fe1dbab9e5481c20b1
generated_at: 2026-12-24T04:21:34.082038+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/layout-default.spec.ts

## Purpose
Vitest unit spec for `LayoutDefault.vue`, the shell the router mounts once as the layout for every route. It checks that the layout reads the hero title, opt-out and centering from the matched route's `meta`, renders the matched view, reacts to session expiry, builds footer links, and renders module-contributed slots. The chrome components (`AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `DialogHost`) are stubbed, because their own specs already cover them.

## Key elements
- `leaf(text)`: a trivial component that renders `<p>text</p>`, so `<RouterView />` has something to show.
- `router`: a memory-history router with these routes:
  - `/plain`: has a title.
  - `/custom`: has `customHero` and `centered`.
  - `/no-title`: has no `meta`.
  - One route per entry in `STATIC_PAGES`, named with `staticPageRouteName`. These exist so the footer's `RouterLink`s can resolve.
- `CHROME_STUBS`: the stub map for the four chrome components.
- `mountLayout(slots?, usedRouter?)`: mounts `LayoutDefault` with the real Vuetify, i18n and router. It provides `slots` under `SLOTS_KEY`.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- Test groups:
  - **Hero**:
    - A titled route renders an `h1` with the translated title, "Home".
    - A route with `customHero` renders no `h1`.
    - A route with no title renders no `h1`.
  - **Matched view**:
    - The matched route's content renders.
    - `min-h-[60dvh]` appears only for `centered` routes.
  - **Session that died on its own**:
    - Bumping `expiredSignal` shows the "Your session has expired" notification. It also calls `router.replace` with the current path and query and `force: true`.
    - An explicit `signOutForTest()` does not call `replace`.
  - **Footer links**:
    - The footer links the Legal notice page.
    - A router that routes only `terms` yields exactly one link, "Terms of service".
  - **Privacy choices link**:
    - `[data-test="privacy-choices-link"]` is absent when `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` are empty.
    - With Umami configured, clicking the link reopens the consent banner (`promptOpen` becomes true) for a visitor who already granted consent.
  - **Module contributions**:
    - `app-banners` and `app-dialogs` slots render.
    - `app-footer` content renders inside the footer.
    - With no slots, the two contributed elements are the only DOM difference.
- Page-remount fixtures further down: `built` counters, `TypedLeaf`, and `DirtyStaff`, which uses the real `useLeaveGuard`. Also `NOTES` and `pagesRouter()`, which has `:locale`-prefixed `Leaf`, `Private`, `Staff`, `Home` and `Login` routes. These are only partly visible here, so their tests are not described.

## Relationships
- `tests/support/unit/fake-session.ts`: provides `signInForTest` and `signOutForTest`. The spec uses `signOutForTest` to model an explicit logout.
- `tests/support/stub.ts`: provides `asStub`.
- `scripts/audit/unused-locale-keys/scan.ts`: no direct interaction is visible in the shown content.

## Notes
- The shared `router` is module-level and persists across tests. Each test calls `router.push(...)` first to set the current route.
- `vi.spyOn(router, 'replace')` is created inside tests. The logout test calls `mockClear()` so earlier calls don't count.
- Tests use `vi.stubEnv` for the analytics configuration.
- Slots are injected through `provide` using `SLOTS_KEY as symbol`, not through props.
- Tests are written in promise-chain style (`router.push(...).then(...)`) and return the promise.

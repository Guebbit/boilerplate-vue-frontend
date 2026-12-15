---
source: tests/unit/app/layout-default.spec.ts
source_sha256: 7afced126f7bf935aaf39a37559a7b84b8eaa07f2f38f4ad14f504bf2ae00699
context_sha256: 3c35ef05b82f0ecc659d558d2c7fb03137dbb2a355c455fe1dbab9e5481c20b1
generated_at: 2026-12-14T12:11:40.158370+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/layout-default.spec.ts

## Purpose
Unit spec for `LayoutDefault.vue`, the shell the router mounts once as the layout for every route. It checks that the layout reads the hero title, opt-out and centering from the matched route's `meta`, and that it renders the footer, the module-contributed slots and the session-expiry behaviour. The chrome components (`AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `DialogHost`) are stubbed, because their own specs already cover them.

## Key elements
- `leaf(text)`: a trivial `<p>` component, so `<RouterView />` has something to render.
- `router`: a memory-history router with these routes:
  - `/plain`: has a title.
  - `/custom`: sets `customHero` and `centered`.
  - `/no-title`: has no `meta.title`.
  - One route per entry in `STATIC_PAGES`, so the footer's `RouterLink`s can resolve.
- `CHROME_STUBS`: the stub map for the four chrome components.
- `mountLayout(slots, usedRouter)`: mounts `LayoutDefault` with the real Vuetify, i18n and router. It provides `slots` under `SLOTS_KEY`.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- Describe blocks:
  - **The hero**:
    - A translated `<h1>` renders by default.
    - There is no `<h1>` for `customHero` routes.
    - There is no `<h1>` for routes without a title.
  - **The matched view**:
    - The matched route's content renders.
    - `min-h-[60dvh]` appears only when the route is `centered`.
  - **A session that died on its own**:
    - Bumping `useSessionStore().expiredSignal` adds the "Your session has expired" notification. It also calls `router.replace` with the current path and query and `force: true`.
    - An explicit `signOutForTest()` does not trigger `replace`.
  - **The footer links**:
    - The footer shows "Legal notice".
    - A router that declares only the `terms` page yields only a "Terms of service" link.
  - **The privacy choices link**:
    - It is absent when `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` are empty.
    - It reopens the consent banner (`promptOpen`) for a visitor who has already answered, when Umami is configured.
  - **What modules contribute**:
    - The `app-banners`, `app-dialogs` and `app-footer` slots render their contributions.
    - Empty slots add no elements.
- Leave-guard fixtures, which are partly visible:
  - `built` counters track how many times each page was built.
  - `TypedLeaf` is a page with a typed `<input>`.
  - `DirtyStaff` is a page that calls the real `useLeaveGuard(ref(true), () => session.isAuth)`.
  - `NOTES` is the permission set the staff page needs.
  - `pagesRouter()` builds a router with `Leaf`, `Private` (`access: 'auth'`), `Staff` (`access: 'auth'` plus `can: ['display', 'Note']`), `Home`, `Login` and the static pages, all under `/:locale/`.

## Relationships
- `tests/support/unit/fake-session.ts`: provides `signInForTest` and `signOutForTest`. The spec uses them to drive session state.
- `tests/support/stub.ts`: provides `asStub`, imported here as a test helper.
- `scripts/audit/unused-locale-keys/scan.ts`: no direct interaction is visible in this file.

## Notes
- Tests chain `router.push(...).then(...)` and return the promise, instead of using `async/await`.
- The shared `router` is module-level, and the session-expiry tests spy on `router.replace`.
- The privacy-link tests use `vi.stubEnv` to set the analytics env vars.
- The footer cross-links the prose pages by route name. A build that omits a page's route gets no link for it.

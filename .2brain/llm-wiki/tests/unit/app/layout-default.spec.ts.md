---
source: tests/unit/app/layout-default.spec.ts
source_sha256: 7afced126f7bf935aaf39a37559a7b84b8eaa07f2f38f4ad14f504bf2ae00699
context_sha256: 3c35ef05b82f0ecc659d558d2c7fb03137dbb2a355c455fe1dbab9e5481c20b1
generated_at: 2026-12-14T08:57:33.487006+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/layout-default.spec.ts

## Purpose
Unit spec for `LayoutDefault.vue`, the shell the router mounts once as the layout for every route. It checks that the layout reads the hero title, opt-out and centering from the matched route's `meta`, and that it handles session expiry, footer links, the privacy-choices link and module-contributed slots. The chrome components (`AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `DialogHost`) are stubbed, because their own specs already cover them.

## Key elements
- `leaf(text)`: a trivial component, so `<RouterView />` has something to render.
- `router`: a memory-history router with `/plain`, `/custom` (`customHero`, `centered`) and `/no-title`. It also has one route per entry in `STATIC_PAGES`, so the footer's `RouterLink`s resolve.
- `CHROME_STUBS`: the stub map for the four chrome components.
- `mountLayout(slots, usedRouter)`: mounts `LayoutDefault` with the real Vuetify, i18n and router. It provides `slots` under `SLOTS_KEY`.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- Test groups, by `describe`:
  - **The hero:** renders the translated title in an `h1`. There is no `h1` for `customHero` routes or for routes without a title.
  - **The matched view:** renders the matched route's content. It adds `min-h-[60dvh]` only when the route sets `centered`.
  - **A session that died on its own:** bumping `useSessionStore().expiredSignal` pushes the "session has expired" message to the notifications store. It also calls `router.replace` on the current route (path and query kept) with `force: true`. An explicit `signOutForTest()` does nothing.
  - **The footer links:** includes the Legal notice link. A router that only declares `terms` yields only "Terms of service".
  - **The privacy choices link:** `[data-test="privacy-choices-link"]` is absent when `VITE_UMAMI_WEBSITE_ID` and `VITE_FARO_URL` are empty. With Umami configured and consent already granted, clicking it sets `promptOpen` back to `true`.
  - **What modules contribute:** renders the `app-banners`, `app-dialogs` and `app-footer` slots. The footer slot renders inside `<footer>`. Without slots, the element count differs from the filled case by exactly 2.
- Later in the file, a second set of fixtures covers leaving or keeping pages:
  - `built`: counters for how many times a page was set up, so a remount can be counted.
  - `TypedLeaf`: a page with an `<input>` that bumps `built.leaf`.
  - `DirtyStaff`: a page that bumps `built.staff` and uses the real `useLeaveGuard(ref(true), () => session.isAuth)`.
  - `NOTES`: the permission shape for the staff page (`display`/`Note`).
  - `pagesRouter()`: builds a router with locale-prefixed `Leaf`, `Private` (`access: 'auth'`), `Staff` (`access: 'auth'`, `can: ['display','Note']`), `Home`, `Login` and the static pages.

## Relationships
- `tests/support/unit/fake-session.ts`: provides `signOutForTest` (used in the explicit-logout test). `signInForTest` is also imported, for the later session-driven tests.
- `tests/support/stub.ts`: provides `asStub`, imported for use in the part of the file beyond the shown excerpt.
- `scripts/audit/unused-locale-keys/scan.ts`: no interaction is visible in the shown content.

## Notes
- Tests use promise chains (`router.push(...).then(...)`) instead of `async`/`await`.
- `vi.stubEnv` is used for the analytics environment variables.
- The "session expired" test spies on the shared `router`'s `replace`. The logout test calls `mockClear()` on that spy before it runs.
- The footer test with a reduced router checks that only prose pages that are actually routed get linked.

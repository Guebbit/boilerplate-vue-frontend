---
source: src/app/layouts/LayoutDefault.vue
source_sha256: 5e0cd977ca9b3e90aef769fdd48e3b81d6957582bc209b35996e6ea66711bc81
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:06:06.459311+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/layouts/LayoutDefault.vue

## Purpose
The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it mounts once rather than per view, the focus handoff lives in `router/index.ts`'s `afterEach` and not in `onMounted` here.

## Key elements
- **Route meta readers**: `heroTitle` is `t(route.meta.title)`, or `''` if there is no title. `customHero` and `centered` are true when `route.meta.customHero` or `route.meta.centered` is `true`. `CENTERED_CLASSES` is the Tailwind class string applied to a centered content column (`min-h-[60dvh]`, using `dvh` so the mobile URL bar doesn't push content off-screen).
- **`skipToContent`**: focuses the `MAIN_CONTENT` element by hand, because a bare `href` hash navigation to the router doesn't move focus.
- **Vuetify locale sync**: a `watch` on the i18n `locale` (immediate) sets Vuetify's `current` locale. It falls back to `'en'` when Vuetify has no messages for that locale. It also sets Vuetify's `rtl` map from `localeDirections`.
- **`legalLinks`**: maps `STATIC_PAGES` to `{ page, to }` footer links. It uses `linkIfRouted` and `routerLinkI18n`, and leaves out pages whose module this build doesn't ship.
- **Loading state**:
  - `MAIN_LOADING_KEYS = ['core']` drives the full-page overlay through `useCoreStore().isLoading` (`isMainLoading`).
  - `SIDE_LOADING_KEYS` comes from `collectModuleLoadingKeys(enabledModules)` and drives the corner indicator through `useIsLoading(..., queryClient)` (`isSideLoading`).
  - `showSideLoading` is true only when the key list is non-empty, a side load is active, and the main overlay is not showing.
- **Analytics consent**: `analyticsConsentEnabled` (from `isAnalyticsConsentEnabled()`) gates the footer's "Privacy choices" link. `analyticsConsent` is the store whose `reopen()` that link calls.
- **Module slots** via `useSlot`: `app-banners` (above the hero), `app-dialogs` (beside the dialog host) and `app-footer` (under the footer links).
- **Toasts**: `messages` and `hideMessage` come from the notifications store. `normalizeAlertType` maps unknown types to `'info'` for `v-alert`.
- **Toast height reservation**: a `ResizeObserver` (`toastObserver`) tracks `toastRegion` and stores the height in `toastHeight`. A `watch` publishes it as the CSS variable `--toast-reserve` (`calc(<h>px + 2rem)`) on `<html>`, or removes the variable when the height is 0.
- **Form notice cleanup**: `router.beforeEach` calls `hideFormNotice()`, and a capture-phase `submit` listener on `document` does the same. Both are removed in `onBeforeUnmount`, along with the observer disconnect.
- **Session**: `useSessionStore()` provides `expiredSignal` and `abilitiesSignal`. Their handling lies beyond the visible part of the file, which also imports `enforceRouteAccess`, `forgetListSearches`, `useResetOnViewerChange`, `useDialogStore` and `nextTick`.

## Relationships
The graph lists no neighbors. From its imports, it composes these components:
- `AppNavigation`, `AppHealthBanner` and `AppAnalyticsConsentBanner` from `@/app/components`.
- `DialogHost`, `AppTourHost` and `PageHeader`.

It reads shared infrastructure and toolkit state:
- `@guebbit/vue-toolkit` stores.
- The shared `queryClient`.
- `@/modules` and the kernel slot and registry helpers.
- `@/i18n`.
- Vue Router.

It cooperates with `router/index.ts`, which owns the focus handoff, and `main.css`, which consumes `--toast-reserve` (`scroll-padding-bottom`, `.dialog-content`).

## Notes
- Views can't fill a layout slot or prop, so they customize the hero and centering through route `meta` (`title`, `customHero`, `centered`).
- A module that declares no `loadingKeys` gets no corner indicator. `useIsLoading` treats an empty key list as "every resource", so the layout guards against that.
- No module sets the `core` loading key by default. Bootstrap is covered earlier by `index.html`'s static splash.
- `localeDirections` is only populated after the locale manifest is fetched, so a right-to-left language reads as `ltr` until then.

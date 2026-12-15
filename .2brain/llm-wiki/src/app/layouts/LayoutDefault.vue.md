---
source: src/app/layouts/LayoutDefault.vue
source_sha256: 4d2966a99f6b1b63e26866f8ce234d6e6e561eb1489f76a0f25c5e9709ff9065
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:51:46.935016+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/layouts/LayoutDefault.vue

## Purpose
The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the focus handoff after navigation lives in the `afterEach` hook in `src/app/router/index.ts`, not in this file's `onMounted`.

## Key elements
- **Route meta readers**: `heroTitle` (translated `route.meta.title`), `customHero` (`meta.customHero`, the view renders its own hero) and `centered` (`meta.centered`, uses `CENTERED_CLASSES`: flex column, `min-h-[60dvh]`, centered text).
- **`skipToContent`**: focuses the `MAIN_CONTENT` element by hand, since a bare hash `href` would not move focus.
- **Locale watcher** (immediate): sets Vuetify's `current` locale to the app locale, or `en` if Vuetify has no messages for it. It also fills Vuetify's `rtl` map from `localeDirections`.
- **`legalLinks`**: footer links built from `STATIC_PAGES`. Each is resolved with `linkIfRouted` and `routerLinkI18n`, and pages whose module isn't shipped are skipped.
- **Loading state**:
  - `MAIN_LOADING_KEYS = ['core']` drives the full-page overlay (`isMainLoading`, via `useCoreStore().isLoading`).
  - `SIDE_LOADING_KEYS` comes from `collectModuleLoadingKeys(enabledModules)` and drives the corner indicator (`isSideLoading`, via `useIsLoading` on the shared `queryClient`).
  - `showSideLoading` is true only if the keys are non-empty, a domain store is loading, and the main overlay is not showing.
- **Analytics consent**: `analyticsConsentEnabled` (from `isAnalyticsConsentEnabled()`) and `analyticsConsent` (the store whose `reopen()` the footer "Privacy choices" link calls).
- **Module slots** via `useSlot`: `app-banners` (above the hero), `app-dialogs` (beside the dialog host) and `app-footer` (under the footer links).
- **Toasts**: `messages` and `hideMessage` come from `useNotificationsStore`, and `normalizeAlertType` coerces unknown types to `'info'` for `v-alert`.
- **Toast reserve**: a `ResizeObserver` on `toastRegion` writes `toastHeight`. A watcher sets or removes the `--toast-reserve` CSS variable on `<html>` (`calc(height + 2rem)`), and the observer is disconnected in `onBeforeUnmount`.
- **Session-expiry watcher**: on `expiredSignal`, adds a `session-expired.message` toast and calls `router.replace` to the current path, query and hash with `force: true`, so the route guard runs again. `abilitiesSignal` is also destructured from the session store, and the code that uses it is cut off in the provided content.

## Relationships
The dependency graph lists no neighbors, but the imports show these interactions:
- **Layout components**: `AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `DialogHost`, `AppTourHost` and `PageHeader`.
- **Router**: `useRoute` and `useRouter` from `vue-router`.
- **Stores and infrastructure**:
  - `useSessionStore`
  - `queryClient`
  - `useAnalyticsConsentStore`
  - `STATIC_PAGES` and `staticPageRouteName`
  - `useResetOnViewerChange`
- **Toolkit**: `useCoreStore`, `useIsLoading` and `useNotificationsStore` from `@guebbit/vue-toolkit`.
- **Modules**: `enabledModules` from `@/modules`, `collectModuleLoadingKeys` and `useSlot` from `@/kernel`. This is how modules contribute loading keys and banner, dialog and footer content.

## Notes
- Modules declare per-route hero settings only through `route.meta`, since a layout has no slot or prop a view could fill.
- The overlay answers only to the `core` key, which no module sets by default. A module that must block the screen has to call `setLoading('core', …)` itself.
- Keys nobody declares in `loadingKeys` are deliberately invisible to the corner indicator, and an empty key list would otherwise mean "every resource" to `useIsLoading`.
- The Vuetify RTL direction only becomes accurate after the locale manifest has loaded. Until then every locale is treated as `ltr`.
- The toast stack is `fixed`. The `--toast-reserve` variable keeps it from covering the last footer links (WCAG 2.4.11).

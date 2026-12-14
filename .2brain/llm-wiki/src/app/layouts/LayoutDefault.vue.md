---
source: src/app/layouts/LayoutDefault.vue
source_sha256: 4d2966a99f6b1b63e26866f8ce234d6e6e561eb1489f76a0f25c5e9709ff9065
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:03:49.995129+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/layouts/LayoutDefault.vue

## Purpose
The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the post-navigation focus handoff lives in the router's `afterEach` (`src/app/router/index.ts`), not here.

## Key elements
- **Route-meta readers**: `heroTitle` (translated `route.meta.title`), `customHero` (`meta.customHero === true`, so the view renders its own hero) and `centered` (`meta.centered === true`). `CENTERED_CLASSES` is the Tailwind class string applied to a centered content column (`min-h-[60dvh]`, flex-centered).
- **`skipToContent`**: focuses the `MAIN_CONTENT` element by hand, since a bare `href` hash navigation would not move focus.
- **Locale watcher**: on `locale` change (and immediately), sets Vuetify's `current` locale, falling back to `en` when Vuetify has no messages for it. It also writes Vuetify's `rtl` map from `localeDirections`.
- **`legalLinks`**: footer links built from `STATIC_PAGES`. Each uses `linkIfRouted` plus `routerLinkI18n`, and pages whose module isn't shipped are skipped.
- **Loading state**:
  - `MAIN_LOADING_KEYS = ['core']` drives the full-page overlay through `useCoreStore().isLoading`.
  - `SIDE_LOADING_KEYS` comes from `collectModuleLoadingKeys(enabledModules)` and drives the corner indicator through `useIsLoading(..., queryClient)`.
  - `showSideLoading` is true only when there are keys, the side flag is set, and the main overlay isn't showing.
- **Analytics consent**: `analyticsConsentEnabled` (from `isAnalyticsConsentEnabled()`) and `analyticsConsent` (the store whose `reopen()` the footer "Privacy choices" link calls).
- **Module slots** via `useSlot`: `app-banners` (above the hero), `app-dialogs` (beside the dialog host) and `app-footer` (under the footer links).
- **Toasts**: `messages` and `hideMessage` come from `useNotificationsStore`. `normalizeAlertType` maps free-form types to `success`, `info`, `warning` or `error`, with `info` as the fallback.
- **Toast reserve**: a `ResizeObserver` on `toastRegion` feeds `toastHeight`. A watcher sets or removes the `--toast-reserve` CSS variable on `<html>` as `calc(<height>px + 2rem)`, and the observer is disconnected in `onBeforeUnmount`.
- **Session-expiry watcher**: when `expiredSignal` from `useSessionStore` changes, it adds a `session-expired.message` toast and calls `router.replace` to the current path, query and hash with `force: true`. This re-runs the route guard. `abilitiesSignal` is also destructured from the session store; the watch that uses it is cut off in the available source.
- **Imports of child components**: `AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `DialogHost`, `AppTourHost` and `PageHeader`.

## Relationships
The dependency graph lists no neighbors. From its imports, it composes the app components above and reads shared infrastructure: the session store, analytics consent, `queryClient` and static pages. It also reads kernel helpers (`slots`, `route-link`, `registry`), the module list (`@/modules`), the i18n locale directions, and the `@guebbit/vue-toolkit` core and notifications stores. It also imports `MAIN_CONTENT`, `enforceRouteAccess`, `useResetOnViewerChange`, `useDialogStore` and `useRoute`; the visible part of the source doesn't show how most of these are used beyond `MAIN_CONTENT` in `skipToContent`.

## Notes
- Views can't fill layout slots, so they communicate with the layout only through route `meta` (`title`, `customHero`, `centered`).
- `SIDE_LOADING_KEYS` must be non-empty to show the corner indicator, because `useIsLoading` treats an empty prefix list as "every resource".
- `localeDirections` is populated only after the locale manifest is fetched, so an RTL language is treated as `ltr` until then.
- The `--toast-reserve` property pads the footer and page scroll so the fixed toast stack doesn't cover focus targets (WCAG 2.4.11).

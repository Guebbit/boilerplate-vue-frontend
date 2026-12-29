---
source: src/app/layouts/LayoutDefault.vue
source_sha256: 5e0cd977ca9b3e90aef769fdd48e3b81d6957582bc209b35996e6ea66711bc81
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:50:16.280589+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/layouts/LayoutDefault.vue

## Purpose
The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the post-navigation focus handoff does not live here. `router/index.ts`'s `afterEach` runs it on every page change.

## Key elements
- **Route meta readers**
  - `heroTitle` is the translated `route.meta.title`, or an empty string if there is none.
  - `customHero` is true when `meta.customHero === true`. The route then renders its own hero.
  - `centered` is true when `meta.centered === true`.
  - `CENTERED_CLASSES` is the Tailwind class string for a centered column. It uses `min-h-[60dvh]` so the mobile URL bar does not push content off-screen.
- **`skipToContent`**: focuses the element matching `MAIN_CONTENT` (from `@/app/router/announcer.ts`) by hand. A bare `href` hash navigation would not move focus.
- **Vuetify locale sync**: an immediate `watch` on the i18n `locale` does two things.
  - It sets Vuetify's `current` locale, or `'en'` if Vuetify has no messages for that locale.
  - It sets Vuetify's `rtl` map from `localeDirections[newLocale] === 'rtl'`.
- **`legalLinks`**: the footer's prose-page links. They are built from `STATIC_PAGES` with `linkIfRouted(router, staticPageRouteName(page))` and `routerLinkI18n`. Pages whose module this build does not ship are omitted.
- **Loading state**
  - `MAIN_LOADING_KEYS = ['core']` drives the full-page overlay through `useCoreStore().isLoading`, giving `isMainLoading`.
  - `SIDE_LOADING_KEYS` comes from `collectModuleLoadingKeys(enabledModules)`.
  - `isSideLoading` uses `useIsLoading(SIDE_LOADING_KEYS, queryClient)`.
  - `showSideLoading` drives the corner indicator. It requires a non-empty key list, side loading active, and no main loading.
- **Analytics consent**: `analyticsConsentEnabled` comes from `isAnalyticsConsentEnabled()`. `analyticsConsent` is the store whose `reopen()` the footer "Privacy choices" link calls.
- **Slots**: `appBanners`, `appDialogs` and `appFooter` come from `useSlot('app-banners' | 'app-dialogs' | 'app-footer')`. Modules fill them, for example `account`'s banners and dialogs and `site`'s operator line.
- **Toasts**
  - `messages` and `hideMessage` come from `useNotificationsStore`.
  - `normalizeAlertType` maps unknown types to `'info'` for `v-alert`.
  - `toastRegion`, `toastHeight` and a `ResizeObserver` measure the stack. A `watch` publishes the height as the `--toast-reserve` CSS variable on `<html>`, and removes the variable when the height is 0.
- **Form notice cleanup**: `router.beforeEach` calls `hideFormNotice`, and a capture-phase `submit` listener on `document` does the same. Both are removed in `onBeforeUnmount`, along with the observer.
- **Session**: `useSessionStore()` is read, along with `expiredSignal` and `abilitiesSignal`. The provided source cuts off here, so this page does not describe what they trigger. Imports of `enforceRouteAccess`, `useResetOnViewerChange`, `useDialogStore`, `queryClient`, `forgetListSearches` and `nextTick` suggest session-expiry and viewer-change handling.

## Relationships
Only imports are visible, and no graph neighbors are listed.
- **Components**: `AppNavigation`, `AppHealthBanner`, `AppAnalyticsConsentBanner`, `AppTourHost`, `DialogHost` and `PageHeader`.
- **Router**: `vue-router` (`useRoute`, `useRouter`, `RouterView`, `RouterLink`) and `MAIN_CONTENT` from `@/app/router/announcer.ts`.
- **i18n**: `@/i18n` (`localeDirections`), `@/i18n/router-link.ts`, `vue-i18n` and Vuetify's `useLocale`.
- **Infrastructure**: `static-pages`, `analytics-consent`, `query-client` and `session`.
- **Kernel and modules**: `@/kernel/slots.ts`, `@/kernel/route-link.ts`, `@/kernel/registry` and `@/modules`.
- **Other**: `@guebbit/vue-toolkit` stores, plus `use-form-notice` and `use-list-url-state` from `@/ui/composables`.

## Notes
- Route meta (`title`, `customHero`, `centered`) is the only way a view influences the layout. The layout has no slot or prop for it.
- `core` loading is never set by default. A module that needs to block the whole screen sets it manually with `setLoading('core', …)`. The pre-Vue splash in `index.html` covers app bootstrap.
- A side-loading key that no module declares is deliberately invisible. An empty key list is guarded against, because `useIsLoading` would otherwise treat it as "every resource".
- `--toast-reserve` is consumed by `main.css` (`scroll-padding-bottom`, and `scroll-padding-top` when the stack is raised under the app bar), the footer, and `.dialog-content` below `sm`. It exists so fixed toasts do not obscure focus (WCAG 2.4.11).
- `localeDirections` only has entries after the locale manifest is fetched, so an RTL language is treated as `ltr` until then.

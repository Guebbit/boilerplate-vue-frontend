---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/app/
files: 32
updated: 2026-12-29T06:22:46.319467+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell. It holds the page layout, navigation, router, route guards, error handling, onboarding tours and the development panel. The shell does not name any domain. Routes, nav entries, tours, home-page content and dev-panel blocks are all contributed by enabled modules through the kernel registry. Removing a module therefore removes its menu entry, routes and tour steps.

## Key parts

- **Layout and views** (`layouts/LayoutDefault.vue`, `views/Home.vue`, `views/Error.vue`)
  - `LayoutDefault.vue` is the one shell mounted for every `/:locale` route. It renders the skip link, health banner, navigation, hero, footer, dialog host, toasts and loading indicators around `<RouterView />`.
  - `Home.vue` only renders components that modules contribute to the `home` slot.
  - `Error.vue` shows the translated status and message the router redirected with.
- **Navigation** (`components/AppNavigation.vue` and the `AppNav*` components)
  - `AppNavigation.vue` merges the shell's own entries with module-contributed ones and filters them by route access. It renders the desktop bar, the account and admin menus, pinned buttons and the phone drawer.
  - `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu` and `AppNavPinnedButton` are the building blocks. The icon and pinned buttons share an accessible-name approach and the `use-focus-tooltip.ts` composable.
  - `app-nav-item.ts` defines the `AppNavItem` type.
  - `AppLanguageSwitcher.vue` renders the language menu, and `use-language-switch.ts` holds the switching logic that the phone drawer shares.
- **Banners** (`AppHealthBanner.vue`, `AppAnalyticsConsentBanner.vue`)
  - The health banner probes the API liveness endpoint and shows a "degraded" warning when the API is unreachable.
  - The consent banner appears only when Umami or Faro is configured.
- **Router** (`router/`)
  - `index.ts` builds the router, with domain routes from the registry. It installs the session restore, access, locale and post-navigation hooks (tab title, a11y announcement, focus).
  - `announcer.ts` holds the live-region title and the focus handoff flag.
  - `anchor.ts` waits for `#fragment` targets that render lazily.
  - `fresh-page.ts` loads a fresh page when the viewer goes from somebody to nobody.
  - `stale-deploy.ts` reloads once after a failed chunk import caused by a newer deploy.
  - `navigation.ts` and `oauth-callback.ts` build sign-in "continue" locations and the localised OAuth callback location.
- **Guards** (`guards/`)
  - `authentications.ts` reads `meta.access` and `meta.can`, delegates the decision to `canAccess`, and redirects with a notification if access is denied.
  - `locale-choice.ts` syncs the i18n locale with the `:locale` param. It loads dictionaries and redirects for missing, unsupported or wrongly cased locales.
- **Session hygiene** (`forget-viewer-queries.ts`): clears the shared query cache and held ETags when the signed-in viewer leaves or changes, then refetches the pages on screen. This stops one person's cached data from being shown to the next.
- **Tours** (`tours/`)
  - `catalogue.ts` merges the shell's own tour steps with module-declared ones, using pure functions.
  - `use-tour.ts` is the only file that touches driver.js, which it imports dynamically.
  - `AppTourHost.vue` opens the `welcome` tour on first sign-in, or any tour named by `?tour=<id>`.
- **Dev panel** (`dev/`): `DevelopmentPanel.vue` is shown on Home and lists each module's `devBlocks`, plus the local services. `core-functions.ts` declares the kernel and infrastructure block. The panel only reads existing state.
- **Utils and error handling** (`utils/branding.ts`, `utils/error-messages.ts`, `vue-error-handler.ts`)
  - `branding.ts` resolves the product name and logo from `VITE_APP_NAME` and `VITE_APP_LOGO`.
  - `error-messages.ts` decides which error messages may be shown as themselves and which are replaced by a generic key.
  - `vue-error-handler.ts` is the last-resort handler for `app.config.errorHandler`. It logs the error, reports it to Faro and shows a generic notification.

## How it connects

- **`src/kernel/`**:
  - The shell reads the kernel registry for routes, nav entries, tours and tour steps, home-slot components and dev-panel blocks.
  - Access decisions go through `canAccess` in `src/kernel/route-access.ts`. The router guard, the nav and the History link all use it, so what is reachable and what is shown agree.
- **`src/infrastructure/` and `src/infrastructure/utils/`**: these are listed as dependencies of the shell. The wiki text names these links:
  - The API liveness probe behind the health banner.
  - The observability store that receives errors from `vue-error-handler.ts`.
  - The session and viewer state that the router guards and `forget-viewer-queries.ts` react to.
  - The i18n dictionaries that `locale-choice.ts` loads.

  The source evidence gives no exact import paths.
- `vue-error-handler.ts` is wired in through `main.ts`, which sits outside this module.

## Where to start

- `router/index.ts`: it shows how routes, guards and post-navigation behaviour are assembled from the registry.
- `layouts/LayoutDefault.vue` and `components/AppNavigation.vue`: together they show what the shell renders and how module contributions reach the screen.

## Connected modules
```mermaid
flowchart LR
    m_src_app["src/app/"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    style m_src_app stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `src/app/components/AppAnalyticsConsentBanner.vue` — A Vue single-file component that renders the analytics-consent banner, pinned to the bottom edge of the viewport. It appears only when analytics consent is enabled (Umami or Faro configured). It either asks for consent or tells the user their browser still says yes while their account says no. One answer covers usage statistics and, when Faro is configured, crash reports.
- `src/app/components/AppHealthBanner.vue` — A thin presentational banner that probes the API's liveness endpoint and shows a warning bar when the API is unreachable. It is deliberately framed as "degraded", not "broken", since the app can still render without a backend (bundled dictionaries, cached pages).
- `src/app/components/AppLanguageSwitcher.vue` — App-bar language-switcher menu. It shows the current language as a button (globe icon plus the upper-cased locale code) and opens a dropdown listing the available languages. The switching logic and the choice labels live in `use-language-switch.ts`, which the phone drawer also uses for the same choices. This component only renders the menu.
- `src/app/components/AppNavBarLink.vue` — One desktop navigation-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge over the icon. Because the visible text is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).
- `src/app/components/AppNavIconButton.vue` — An icon-only navigation button (or link) that still has an accessible name. The label is used as both the tooltip text and the `aria-label`, so sighted users who don't recognise the icon and voice-control users (WCAG 2.5.3) see and say the same string. Non-prop attributes fall through to the inner `<v-btn>`, so a parent can use it as a `v-menu` activator.
- `src/app/components/AppNavMenu.vue` — A generic dropdown-menu shell built around `AppNavIconButton`. It renders a list of `AppNavItem`s as an accessible `role="menu"` behind a single icon button. It serves both the account menu and the admin menu, so both share the same keyboard and ARIA behavior.
- `src/app/components/AppNavPinnedButton.vue` — Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus an optional short live detail text (e.g. a cart total) that is hidden on the narrowest screens. A single accessible name combines label, badge and detail, so screen-reader users get the same information at every width.
- `src/app/components/AppNavigation.vue` — The app shell's navigation component. It combines the shell's own nav entries with entries contributed by enabled modules through the kernel registry. It filters them by route access and renders them as the desktop app bar, the account and admin menus, "pinned" buttons beside the account menu, and a right-hand phone drawer. The shell doesn't know which domains exist. Removing a module removes its menu entry too.
- `src/app/components/app-nav-item.ts` — Defines the `AppNavItem` interface, the shape of one navigation entry already resolved for the current visitor (translated, locale-prefixed, counted). It lives in a plain `.ts` file, not inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That produced `no-unsafe-*` noise in the components that used it. The module comment says two components import it from here.
- `src/app/components/use-focus-tooltip.ts` — A Vue composable that manages the open state of a nav button's tooltip using keyboard focus, instead of `v-tooltip`'s built-in `open-on-focus`. It is shared by the icon button and the pinned button, which differ in content but not in tooltip behavior.
- `src/app/components/use-language-switch.ts` — A Vue composable that handles switching the app's language. It provides the one routing step that performs the switch and the label for each language choice. The language menu in the bar and the language entries in the phone drawer both use it.
- `src/app/dev/DevelopmentPanel.vue` — The development panel shown on the Home page. It lists what the app does module by module, links to where each feature can be opened, and shows the local services around the app (API, mail, webhook receiver, statistics). `Home.vue` loads it, and the module `devBlocks` data it reads is declared only in development, so production builds carry neither the panel nor its data. It only reads existing state (the registry, the router and the session) and never asks for anything.
- `src/app/dev/core-functions.ts` — Declares, as plain data, the "kernel and infrastructure" block shown in the development panel (`DevelopmentPanel.vue`). The panel renders one block per enabled module (each module declares its own via `devBlocks` in its `module.ts`), plus this one last. It covers functionality that belongs to no module and is identical on every tier. Text is in English on purpose, since the panel has no locale key.
- `src/app/forget-viewer-queries.ts` — Prevents one person's cached data from being served to the next person. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. When the signed-in viewer leaves or is replaced, this file clears the shared query cache and held ETags. It then refetches the pages still on screen. It covers every module, so CRUD modules need no code of their own.
- `src/app/guards/authentications.ts` — Route access control for the router. It reads a route's `meta.access` and `meta.can`, decides whether the visitor may enter, and redirects with a notification if not. The decision itself is delegated to `canAccess` (`src/kernel/route-access.ts`), the single predicate shared by the router guard, the nav and the History link, so what is reachable and what is shown cannot disagree.
- `src/app/guards/locale-choice.ts` — Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). A locale switch runs no cleanup step, so a screen whose server text must follow the language has to re-read it itself.
- `src/app/layouts/LayoutDefault.vue` — The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the post-navigation focus handoff does not live here. `router/index.ts`'s `afterEach` runs it on every page change.
- `src/app/router/anchor.ts` — Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll-to-fragment would otherwise find nothing.
- `src/app/router/announcer.ts` — Holds small router-owned state for accessibility. It tracks the last navigation's page title for a visually-hidden live region, so screen-reader users hear page changes (WCAG 4.1.3). It also holds a one-shot flag for moving focus to the main landmark after a real page change. It is deliberately a module-level ref and flag rather than a store, because only the router writes this state and a single layout component reads it.
- `src/app/router/fresh-page.ts` — Ensures a page never outlives the person it was for. When the session's viewer goes from somebody to nobody (in this tab or another), the app loads a fresh page from the server so everything held in memory is discarded. All session endings go through this one module: a single watch on the viewer and a single router navigation guard.
- `src/app/router/index.ts` — Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so the file names no domain. It also installs the guards and hooks that restore the session, enforce route access, sync the i18n locale, and set the tab title, the a11y announcement and focus after navigation.
- `src/app/router/navigation.ts` — Defines the sign-in and sign-up route names and helpers that build "continue here after login" router locations. The route names are plain strings, not typed route names, because the account module that declares them may be absent from a given build. Callers therefore check `router.hasRoute` before using them.
- `src/app/router/oauth-callback.ts` — Builds the localised router location for the backend's locale-less `/oauth/callback` redirect. Because `NODE_FRONTEND_URL` names only an origin, the visitor's language comes back as a `?locale=` query parameter (saved by the backend at the start of the OAuth round trip). This file turns that into a proper `OAuthCallback` route location with a locale param.
- `src/app/router/stale-deploy.ts` — Recovers from a stale deployed build: an open tab whose asset manifest was replaced by a newer deploy, so its next lazily-imported route chunk 404s. Vite reports this as a `vite:preloadError` event. The fix is to reload the page once. The retry is capped at one so a genuinely broken build still reaches the error page instead of reloading forever.
- `src/app/tours/AppTourHost.vue` — A render-nothing Vue component (`<span hidden />`) that decides when an onboarding tour opens. It handles two triggers: the first sign-in on a browser opens the `welcome` tour once, and a `?tour=<id>` query parameter opens that tour on any route. The "?" button and the account menu use the same parameter to request a tour.
- `src/app/tours/catalogue.ts` — Defines the guided-tour catalogue: which tours exist, their versions, and the steps owned by the shell itself (the app bar). It merges these with tours and steps declared by enabled modules and filters out steps that cannot be shown. It contains pure functions only (see `docs/understand/tours.md`).
- `src/app/tours/use-tour.ts` — The only file that touches driver.js. It exposes a composable, `useTour()`, whose `startTour(id)` builds a tour's steps from the catalogue, drops steps whose anchors aren't on screen, translates them, and shows them. The tour is marked as seen when it opens. driver.js and its CSS are imported dynamically on first use, so they stay out of the boot bundle.
- `src/app/utils/branding.ts` — Resolves the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden at runtime in a running container, so renaming the app needs no source edits.
- `src/app/utils/error-messages.ts` — Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text, such as a stale chunk's URL or a caught `Error.message`. Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file holds the single predicate that its consumers use, so they cannot disagree about what counts as "known".
- `src/app/views/Error.vue` — Generic error page view. It shows the status and message that the router redirected with, translated through i18n, and gives the user a button back to the Home route.
- `src/app/views/Home.vue` — The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.
- `src/app/vue-error-handler.ts` — Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` (wired in `main.ts`). When a component's render, setup, or watcher throws and nothing downstream catches it, this logs the error, reports it to Faro through the observability store, and shows the visitor a generic error notification instead of leaving a blank page.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/app/
files: 31
updated: 2026-12-24T23:37:44.410835+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell: the part of the frontend that belongs to no domain module. It provides the router and its guards, the default page layout, navigation, the Home and Error views, global error handling, guided tours, and a development panel. It names no domain modules. Routes, nav entries, home-page content, tour steps and dev blocks all come from enabled modules through the kernel registry. Removing a module therefore removes its menu entry and routes with no change here.

## Key parts

- **Router (`router/`)**
  - `index.ts` builds the Vue Router instance. Every route sits under `/:locale`. The file adds the shell's own Home and Error routes, redirects, scroll behavior and the navigation error handler. `afterEach` sets the tab title, the a11y announcement and focus.
  - `announcer.ts` holds the live-region page title and the focus-handoff flag.
  - `anchor.ts` waits for `#fragment` targets that render late.
  - `navigation.ts` builds sign-in/sign-up locations with `?continue=`.
  - `oauth-callback.ts` turns the backend's `?locale=` redirect into a localised route.
  - `stale-deploy.ts` reloads once when a lazy chunk 404s after a new deploy.
- **Guards (`guards/`)**
  - `authentications.ts` defines the `meta.access` / `meta.can` vocabulary. It also provides the session-restore and access-enforcement guards. The access decision itself is delegated to `canAccess` in the kernel.
  - `locale-choice.ts` keeps the i18n locale in sync with `:locale`. It loads dictionaries and redirects bad or wrongly-cased tags.
- **Layout and views (`layouts/`, `views/`)**
  - `LayoutDefault.vue` is the single shell mounted for every route. It holds the skip link, health banner, navigation, hero, footer, dialog host, toasts and `<RouterView />`.
  - `Home.vue` renders whatever modules contribute to the `home` slot.
  - `Error.vue` is the generic error page.
- **Navigation components (`components/`)**
  - `AppNavigation.vue` builds entries from the shell's `Home` entry plus module contributions. It filters them by access and renders the desktop bar, account and admin menus, pinned buttons and the phone drawer.
  - The building blocks are `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu` and `AppNavPinnedButton`. The `AppNavItem` type lives in `app-nav-item.ts`.
  - `use-focus-tooltip.ts` supplies shared tooltip behavior.
  - `AppLanguageSwitcher.vue` and `use-language-switch.ts` serve both the bar and the phone drawer.
- **Banners (`components/`)**
  - `AppHealthBanner.vue` shows a degraded warning when the API liveness probe fails.
  - `AppAnalyticsConsentBanner.vue` asks guests to accept or decline analytics.
- **Tours (`tours/`)**
  - `catalogue.ts` is pure data and functions. It defines the tours and the app-bar steps, and merges in module-contributed steps.
  - `use-tour.ts` is the only code that touches driver.js, which it loads lazily.
  - `AppTourHost.vue` opens the welcome tour on first sign-in, or any tour named by `?tour=`.
- **Cross-cutting**
  - `forget-viewer-queries.ts` clears all cached queries when the signed-in user changes.
  - `vue-error-handler.ts` is the last-resort `app.config.errorHandler`. It reports to Faro and shows a generic notification.
  - `utils/branding.ts` reads the product name and logo from `VITE_APP_NAME` and `VITE_APP_LOGO`.
  - `utils/error-messages.ts` decides which error messages may be shown verbatim and which become a generic key.
- **Dev only (`dev/`)**
  - `DevelopmentPanel.vue` and `core-functions.ts` render the module-by-module overview on Home. The panel is loaded in development only.

## How it connects

- **`src/kernel/`**: The shell depends on the kernel registry for module-contributed routes, nav entries, home components, tour steps and dev blocks. Its guards and nav use the kernel's shared `canAccess` predicate (`src/kernel/route-access.ts`), so route reachability and menu visibility agree.
- **`src/infrastructure/` and `src/infrastructure/utils/`**: These are listed as dependencies of the shell. The page evidence does not detail which specific pieces the shell uses from them. The behaviors it describes as handled here involve i18n, Faro reporting, the toolkit query cache and the analytics consent store.
- **Repository root**: Deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`, `NODE_FRONTEND_URL`) drives branding and the OAuth callback. `main.ts` wires `vue-error-handler.ts`.

## Where to start

- `router/index.ts`: it shows how the shell composes module routes, guards and post-navigation behavior.
- `layouts/LayoutDefault.vue`, then `components/AppNavigation.vue`: together they show what every page is wrapped in and how module contributions become visible UI.

## Connected modules
```mermaid
flowchart LR
    m_src_app["src/app/"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    style m_src_app stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `src/app/components/AppAnalyticsConsentBanner.vue` — A guest analytics-consent banner pinned to the bottom of the viewport. It asks visitors to accept or decline analytics. One answer covers usage statistics, and also crash reports and page speed when Faro is configured. Both choices are persisted through the analytics consent store.
- `src/app/components/AppHealthBanner.vue` — A thin presentational banner that probes the API's liveness endpoint and shows a "degraded" warning bar when the API is unreachable. It is deliberately not an error page: the app still renders much without a backend (bundled dictionaries, cached pages).
- `src/app/components/AppLanguageSwitcher.vue` — App-bar language-switcher menu. It shows a button with the current locale code (e.g. "EN") that opens a dropdown listing the available languages. Switching logic and choice labels live in `use-language-switch.ts`, which the phone drawer also uses, so both surfaces offer the same choices.
- `src/app/components/AppNavBarLink.vue` — A single desktop nav-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge on the icon. Because the visible label is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).
- `src/app/components/AppNavIconButton.vue` — An icon-only navigation button (or link) that still has an accessible name. The label is used both as `aria-label` and as tooltip text, so sighted users who don't recognise the icon and voice-control users see and say the same string (WCAG 2.5.3). It also works as a `v-menu` activator, because undeclared attributes fall through to the inner `<v-btn>`.
- `src/app/components/AppNavMenu.vue` — A generic dropdown-menu shell around `AppNavIconButton`. It renders a list of `AppNavItem`s as a `role="menu"` behind a single icon button, and is used for both the account menu and the admin menu so they share one keyboard and accessibility contract.
- `src/app/components/AppNavPinnedButton.vue` — Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus a short live detail text (e.g. a cart total) that is hidden on the narrowest screens. It wraps everything in a tooltip and gives the button a single accessible name covering label, count and detail, so screen-reader users get the same information sighted users see at any width.
- `src/app/components/AppNavigation.vue` — The app shell's navigation component. It builds the nav entries from the shell's own `Home` entry plus the entries contributed by enabled modules through the kernel registry. It filters them by what the current visitor may access, and renders them as the desktop app bar, the account and admin menus, "pinned" buttons beside the account menu, and a right-hand phone drawer. The shell names no domain modules, so removing a module also removes its menu entry.
- `src/app/components/app-nav-item.ts` — Defines the `AppNavItem` interface: a plain-data description of one navigation entry, already resolved for the current visitor (translated, locale-prefixed, counted). It lives in its own `.ts` file, rather than inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That caused `no-unsafe-*` noise once `allowComponentTypeUnsafety` stopped hiding it.
- `src/app/components/use-focus-tooltip.ts` — A composable that drives the open state of a nav button's tooltip from keyboard focus, rather than relying on `v-tooltip`'s own `open-on-focus` wiring. It exists so the icon button and the pinned button can share identical tooltip behavior, even though they differ in what they display.
- `src/app/components/use-language-switch.ts` — A Vue composable that handles switching the app's language. It supplies the list of language choices, the active locale, a label for each choice, and a `switchLanguage` action that performs the single routing step. Both the language menu in the bar and the language entries in the phone drawer use it.
- `src/app/dev/DevelopmentPanel.vue` — The development panel shown on the Home page. It lists what the app does module by module, where to open each feature, and the local services around the app (API, mail, webhook receiver, statistics). It is loaded by `Home.vue` in development only, so production builds include neither this component nor the modules' `devBlocks` data. It only reads state the app already holds (registry, router, session) and asks for nothing.
- `src/app/dev/core-functions.ts` — Declares, as plain data, the development panel block for the part of the app that belongs to no module: the kernel and infrastructure. The panel draws one block per enabled module (each declared in that module's `module.ts` via `devBlocks`), then this one last. It is the same on every tier. Text is English on purpose, since the panel carries no locale key.
- `src/app/forget-viewer-queries.ts` — Clears everything cached for the previous user when the signed-in person leaves or is replaced. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next person with no request. It covers the query cache for every module, so a CRUD module needs no code of its own. It does not cover a store's own refs (`useResetOnViewerChange`) or a page's own values, because the layout remounts the page.
- `src/app/guards/authentications.ts` — Route access control for the router. It defines the `meta.access` / `meta.can` route-meta vocabulary and provides the two functions a global `beforeEach` runs: one silently restores the session, the other enforces the route's requirement and redirects with a notification. The access decision itself is delegated to `canAccess` (`src/kernel/route-access.ts`), the single predicate shared by the router guard, the nav and the History link, so reachability and visibility cannot disagree.
- `src/app/guards/locale-choice.ts` — Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). Caches that hold server text depend on the active locale (`dependsOn` in the store), so a switch here needs no separate cleanup.
- `src/app/layouts/LayoutDefault.vue` — The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the post-navigation focus handoff lives in the router's `afterEach` (`src/app/router/index.ts`), not here.
- `src/app/router/anchor.ts` — Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll would otherwise find nothing to scroll to.
- `src/app/router/announcer.ts` — Holds small router-owned state for accessibility: the last navigation's page title (rendered in a visually-hidden live region so screen-reader users hear page changes, WCAG 4.1.3) and a one-shot flag for moving focus to the main landmark after a real page change. It is kept as module-level state rather than in a store because only the router writes it and the layout reads it.
- `src/app/router/index.ts` — Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so this file names no domain. It also defines the shell's own routes (Home, Error), the redirects and catch-alls, scroll behavior, and the navigation error handler. Guards restore the session, enforce `meta.access` and sync the i18n locale. `afterEach` sets the tab title, the a11y announcement and focus.
- `src/app/router/navigation.ts` — Defines the sign-in/sign-up route names and helpers that build router locations carrying a `?continue=` query, so a visitor can be sent back to where they were headed after authenticating. The route names are plain strings because the account module that declares them may be absent from a given build, so callers check `router.hasRoute` first.
- `src/app/router/oauth-callback.ts` — Builds the localised router location for the backend's locale-less `/oauth/callback` redirect. Because `NODE_FRONTEND_URL` names only an origin, the backend returns the visitor's language as a `?locale=` query parameter. This file turns that into a locale-prefixed `OAuthCallback` route.
- `src/app/router/stale-deploy.ts` — Recovers from a stale deployed build: an open tab whose asset manifest was replaced by a newer deploy, so its next lazily-imported route chunk 404s. Vite reports this as a `vite:preloadError` event. The fix is to reload the page once. The retry is limited to once so that a build that is actually broken still reaches the error page instead of reloading forever.
- `src/app/tours/AppTourHost.vue` — A render-nothing Vue component (`<span hidden />`) that decides when a guided tour opens. It handles two triggers: the welcome tour on a browser's first sign-in, and a `?tour=<id>` query parameter that opens the named tour on any route. A "?" button or the account menu asks for a tour by setting that same parameter.
- `src/app/tours/catalogue.ts` — Defines the guided-tour catalogue: which tours exist, their versions, and the steps the shell itself owns (the app bar). Module-contributed steps and definitions are merged in, and steps that cannot be shown are dropped. It contains only pure functions. See `docs/understand/tours.md`.
- `src/app/tours/use-tour.ts` — The single place that touches driver.js. It exposes a composable that assembles a guided tour's steps (dropping anchors not on screen), translates them, shows them, and records the tour as seen when it opens. driver.js and its stylesheet are loaded lazily on first use, so they stay out of the boot bundle. Further background is referenced in `docs/understand/tours.md`.
- `src/app/utils/branding.ts` — Centralizes the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden in a running container, so rebranding requires no source changes.
- `src/app/utils/error-messages.ts` — Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text (a stale chunk's URL, a caught `Error.message`). Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file is the single predicate that decides what counts as a "known" message.
- `src/app/views/Error.vue` — Generic error page view. It shows the status and message the router redirected with, translating the message through i18n. It also offers a button back to the Home route.
- `src/app/views/Home.vue` — The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.
- `src/app/vue-error-handler.ts` — Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` and wired in `main.ts`. When a component's render, setup or watcher throws and nothing downstream catches it, this reports the error to Faro and shows the visitor a generic error notification instead of leaving a blank page.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

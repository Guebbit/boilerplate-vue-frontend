---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/app/
files: 31
updated: 2026-12-15T05:46:05.089947+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell: the part of the frontend that belongs to no domain module. It owns the router and its guards, the page layout, the navigation bar and phone drawer, the Home and Error views, global error handling, guided tours, branding, and the development panel. Domain features come from enabled modules through the kernel registry, so the shell names no domain. Removing a module also removes its routes and menu entries.

## Key parts

- **Router (`router/`)**
  - `index.ts` builds the Vue Router instance. Every route sits under `/:locale`. Domain routes come from the registry, and the shell adds its own Home and Error routes, redirects, scroll behavior and the navigation error handler. Its `afterEach` sets the tab title, the screen-reader announcement and focus.
  - `announcer.ts` holds the a11y state: the live-region page title and a one-shot focus flag.
  - `anchor.ts` waits for `#fragment` targets that render lazily.
  - `navigation.ts` builds `?continue=` locations for sign-in and sign-up.
  - `oauth-callback.ts` turns the backend's `?locale=` redirect into a localised `OAuthCallback` route.
  - `stale-deploy.ts` reloads once on `vite:preloadError`.
- **Guards (`guards/`)**
  - `authentications.ts` defines the `meta.access` / `meta.can` vocabulary. It restores the session silently and enforces route access with a redirect and a notification. The decision itself is delegated to `canAccess` in the kernel.
  - `locale-choice.ts` syncs the i18n locale with the `:locale` param. It loads dictionaries and remote overrides, and it redirects when the param is missing, unsupported or wrongly cased.
- **Layout and views (`layouts/`, `views/`)**
  - `LayoutDefault.vue` is the single shell mounted for all locale routes. It holds the skip link, health banner, navigation, hero, footer, dialogs, toasts and `<RouterView />`.
  - `Home.vue` renders whatever modules contribute to the `home` slot.
  - `Error.vue` shows a translated status and message.
- **Navigation and banners (`components/`)**
  - `AppNavigation.vue` merges shell and module nav entries and filters them by route access. It renders the desktop bar, the account and admin menus, pinned buttons and the phone drawer.
  - Building blocks: `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu`, `AppNavPinnedButton` and `AppLanguageSwitcher`.
  - `app-nav-item.ts` defines the `AppNavItem` type.
  - Composables: `use-focus-tooltip.ts` (focus-driven tooltips) and `use-language-switch.ts` (shared by the bar menu and the drawer).
  - Banners: `AppHealthBanner.vue` (API liveness warning) and `AppAnalyticsConsentBanner.vue` (accept or decline analytics).
- **Tours (`tours/`)**
  - `catalogue.ts` is pure data and functions that merge shell and module tours.
  - `use-tour.ts` is the only file that touches driver.js, and it lazy-loads it.
  - `AppTourHost.vue` opens the welcome tour on a first sign-in and any tour named by `?tour=<id>`.
- **Cross-cutting**
  - `forget-viewer-queries.ts` clears the TanStack query cache and the HTTP ETag store when the signed-in person leaves or is replaced.
  - `vue-error-handler.ts` is the last-resort handler. It reports to Faro and shows a generic notification.
  - `utils/branding.ts` reads the product name and logo from `VITE_APP_NAME` and `VITE_APP_LOGO`.
  - `utils/error-messages.ts` decides which error messages may be shown as themselves and which are replaced by a generic key.
- **Development (`dev/`)**
  - `DevelopmentPanel.vue` is loaded by `Home.vue` in development only. It lists each enabled module's `devBlocks` plus the shell's own block from `core-functions.ts`.

## How it connects

- **`src/kernel/`**: The shell reads the kernel registry for module routes, nav entries, tours, the `home` slot and `devBlocks`. Route access goes through `canAccess` in `src/kernel/route-access.ts`. The router guard, the nav and the History link all share that predicate.
- **`src/infrastructure/` (and `utils/`)**: The shell sits on top of infrastructure services such as the i18n store, the analytics consent store, the session, Faro reporting, the query cache and the HTTP ETag store. The guards, banners, error handler and `forget-viewer-queries.ts` use them.
- **Repository root**: Per the file notes, `main.ts` wires `vue-error-handler.ts` into `app.config.errorHandler`. `docs/understand/tours.md` documents the tours. Branding comes from deployment configuration.

## Where to start

- `router/index.ts`: it shows how the shell, the registry, the guards and the post-navigation focus fit together.
- `layouts/LayoutDefault.vue` and `components/AppNavigation.vue`: they show what the user sees and how module contributions become menu entries.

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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_kernel|src/kernel/]]

## Files
- `src/app/components/AppAnalyticsConsentBanner.vue` — A guest analytics-consent banner pinned to the bottom of the viewport. It asks visitors to accept or decline analytics. One answer covers usage statistics, and also crash reports and page speed when Faro is configured. Both choices are persisted through the analytics consent store.
- `src/app/components/AppHealthBanner.vue` — A thin presentational banner that probes the API's liveness endpoint and shows a "degraded" warning bar when the API is unreachable. It is deliberately not an error page: the app still renders much without a backend (bundled dictionaries, cached pages).
- `src/app/components/AppLanguageSwitcher.vue` — App-bar language-switcher menu. It shows a button with the current locale code (e.g. "EN") that opens a dropdown listing the available languages. Switching logic and choice labels live in `use-language-switch.ts`, which the phone drawer also uses, so both surfaces offer the same choices.
- `src/app/components/AppNavBarLink.vue` — A single desktop nav-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge on the icon. Because the visible label is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).
- `src/app/components/AppNavIconButton.vue` — An icon-only navigation button (or link) that still has an accessible name. The label is used both as `aria-label` and as tooltip text, so sighted users who don't recognise the icon and voice-control users see and say the same string (WCAG 2.5.3). It also works as a `v-menu` activator, because undeclared attributes fall through to the inner `<v-btn>`.
- `src/app/components/AppNavMenu.vue` — A generic dropdown-menu shell around `AppNavIconButton`. It renders a list of `AppNavItem`s as a `role="menu"` behind a single icon button, and is used for both the account menu and the admin menu so they share one keyboard and accessibility contract.
- `src/app/components/AppNavPinnedButton.vue` — Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus a short live detail text (e.g. a cart total) that is hidden on the narrowest screens. It wraps everything in a tooltip and gives the button a single accessible name covering label, count and detail, so screen-reader users get the same information sighted users see at any width.
- `src/app/components/AppNavigation.vue` — The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with those contributed by enabled modules through the kernel registry. Each section is filtered by route access, and the result is rendered as the desktop bar (icon + label), the account and admin menus, `pinned` buttons beside the account menu, and the right-hand drawer used on phones. The shell does not know which domains exist, so removing a module also removes its menu entry.
- `src/app/components/app-nav-item.ts` — Defines the `AppNavItem` interface: a plain-data description of one navigation entry, already resolved for the current visitor (translated, locale-prefixed, counted). It lives in its own `.ts` file, rather than inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That caused `no-unsafe-*` noise once `allowComponentTypeUnsafety` stopped hiding it.
- `src/app/components/use-focus-tooltip.ts` — A Vue composable that manages the open state of a nav button's tooltip using keyboard focus. It replaces `v-tooltip`'s built-in `open-on-focus` wiring. The icon button and the pinned button share it, because they differ only in what they show and not in how the tooltip behaves.
- `src/app/components/use-language-switch.ts` — A Vue composable that handles switching the app's language. It supplies the list of language choices, the active locale, a label for each choice, and a `switchLanguage` action that performs the single routing step. Both the language menu in the bar and the language entries in the phone drawer use it.
- `src/app/dev/DevelopmentPanel.vue` — The development panel shown on the Home page. It lists what the app does module by module, where to open each feature, and the local services around the app (API, mail, webhook receiver, statistics). It is loaded by `Home.vue` in development only, so production builds include neither this component nor the modules' `devBlocks` data. It only reads state the app already holds (registry, router, session) and asks for nothing.
- `src/app/dev/core-functions.ts` — Declares, as plain data, the development panel block for the part of the app that belongs to no module: the kernel and infrastructure. The panel draws one block per enabled module (each declared in that module's `module.ts` via `devBlocks`), then this one last. It is the same on every tier. Text is English on purpose, since the panel carries no locale key.
- `src/app/forget-viewer-queries.ts` — Clears everything the shared TanStack query cache and the HTTP ETag store hold for the signed-in person when that person leaves or is replaced. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this the next person would be served the previous person's cached lists with no request. It covers the query cache for every module, so a CRUD module needs no code of its own.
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
- `src/app/tours/use-tour.ts` — This file is the only place that touches driver.js. It provides the `useTour` composable. Its `startTour(id)` builds a tour's steps, drops steps whose anchors aren't on screen, translates them, shows them, and records the tour as seen. driver.js and its stylesheet are loaded on first use, so they stay out of the boot bundle. The file's header points to `docs/understand/tours.md` for background.
- `src/app/utils/branding.ts` — Centralizes the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden in a running container, so rebranding requires no source changes.
- `src/app/utils/error-messages.ts` — Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text (a stale chunk's URL, a caught `Error.message`). Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file is the single predicate that decides what counts as a "known" message.
- `src/app/views/Error.vue` — Generic error page view. It shows the status and message the router redirected with, translating the message through i18n. It also offers a button back to the Home route.
- `src/app/views/Home.vue` — The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.
- `src/app/vue-error-handler.ts` — Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` and wired in `main.ts`. When a component's render, setup or watcher throws and nothing downstream catches it, this reports the error to Faro and shows the visitor a generic error notification instead of leaving a blank page.

---
[[target-repo_INDEX|← target-repo index]]

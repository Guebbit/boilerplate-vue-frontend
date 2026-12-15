---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/app/
files: 31
updated: 2026-12-14T12:52:40.648484+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell. It holds the parts of the frontend that belong to no single domain module: the router, the page layout, navigation, route guards, onboarding tours, error handling, branding and the Home and Error views. The shell doesn't know which domains exist. Routes, nav entries, tours and Home content all come from enabled modules through the kernel registry, so removing a module also removes its menu entry.

## Key parts

- **Router (`router/`)**
  - `index.ts` builds the router. Every route sits under `/:locale`, and domain routes come from the registry. Its guards restore the session, enforce `meta.access` and sync the locale. Its `afterEach` hook sets the tab title, the screen-reader announcement and focus.
  - `announcer.ts` holds the announcement and focus state for accessibility.
  - `anchor.ts` waits for `#fragment` targets that render lazily.
  - `stale-deploy.ts` reloads once when a lazy chunk 404s after a new deploy.
  - `navigation.ts` builds sign-in and sign-up "continue here" locations.
  - `oauth-callback.ts` turns the backend's locale-less OAuth redirect into a localised route.
- **Guards (`guards/`)**
  - `authentications.ts` defines `meta.access` and `meta.can`, restores the session and enforces access. It delegates the decision to `canAccess`, which the nav also uses.
  - `locale-choice.ts` keeps the i18n locale in step with `:locale`. It loads dictionaries and redirects when the param is missing, unsupported or wrongly cased.
- **Layout and views (`layouts/`, `views/`)**
  - `LayoutDefault.vue` is the single shell mounted for all routes. It contains the skip link, health banner, navigation, hero, footer, dialogs, toasts and the `<RouterView />`.
  - `Home.vue` renders whatever modules contribute to the `home` slot.
  - `Error.vue` is the generic error page.
- **Navigation and banners (`components/`)**
  - `AppNavigation.vue` merges the shell's own entries with module-contributed ones, filters them by the visitor's access, and renders the desktop bar, the account and admin menus, the pinned buttons and the phone drawer.
  - Smaller pieces are `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu`, `AppNavPinnedButton` and `AppLanguageSwitcher`.
  - `app-nav-item.ts` defines the `AppNavItem` type. `use-focus-tooltip.ts` and `use-language-switch.ts` are shared composables.
  - `AppHealthBanner.vue` warns when the API is unreachable, and `AppAnalyticsConsentBanner.vue` asks guests for analytics consent.
- **Tours (`tours/`)**
  - `catalogue.ts` defines the shell's tours and merges them with module-declared ones.
  - `use-tour.ts` is the only place that touches driver.js, which it loads lazily.
  - `AppTourHost.vue` opens the `welcome` tour on first sign-in, or any tour requested through `?tour=<id>`.
- **Cross-cutting**
  - `forget-viewer-queries.ts` clears the TanStack query cache and held ETags when the signed-in viewer changes.
  - `vue-error-handler.ts` is the last-resort Vue error handler. It logs the error, reports it to Faro and shows a generic notification.
  - `utils/branding.ts` resolves the product name and logo from deployment config.
  - `utils/error-messages.ts` decides which error messages are safe to show verbatim.
- **Development only (`dev/`)**
  - `DevelopmentPanel.vue` and `core-functions.ts` render the Home-page panel that lists modules and local services. Production builds don't include them.

## How it connects

- **Enabled modules, through the kernel registry:** the router, `AppNavigation`, the tour catalogue and `Home.vue` all pull in what modules contribute. The development panel reads each module's `devBlocks` from the same registry. The shell names no domain itself.
- **`src/modules/account/`:** `router/navigation.ts` refers to the account module's sign-in and sign-up routes by plain string name, because the module may be absent from a build. Callers check `router.hasRoute` first. The session restore, access checks and sign-in behind the guards and the account menu also relate to this module.
- **`src/infrastructure/` and `src/infrastructure/utils/`:** the shell relies on these for shared services. Examples from the page descriptions are the observability store used by the error handler, the shared query cache that `forget-viewer-queries.ts` empties, and i18n. This page doesn't show the exact imports.
- **`src/` and the repository root:** `vue-error-handler.ts` is wired into `app.config.errorHandler` in `main.ts`. The tour docs are in `docs/understand/tours.md`.

## Where to start

- `router/index.ts` shows how the shell assembles routes, guards and post-navigation behavior from the registry.
- `components/AppNavigation.vue` shows how module contributions become the visible navigation. Read `layouts/LayoutDefault.vue` alongside it to see where everything sits on the page.

## Connected modules
```mermaid
flowchart LR
    m_src_app["src/app/"]
    m_src["src/<br/>28 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_app --- m_src
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_modules_account
    style m_src_app stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src|src/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]]

## Files
- `src/app/components/AppAnalyticsConsentBanner.vue` — The guest analytics-consent banner. It is pinned to the bottom edge of the viewport and asks anonymous visitors to accept or decline analytics. One answer covers usage statistics and, when Faro is configured, crash reports and page speed.
- `src/app/components/AppHealthBanner.vue` — A thin presentational banner that probes the API's liveness endpoint and shows a warning bar when the API is unreachable. It is deliberately framed as "degraded", not "broken", since the app can still render without a backend (bundled dictionaries, cached pages).
- `src/app/components/AppLanguageSwitcher.vue` — App-bar language-switcher menu. It shows the current language as a button (globe icon plus the upper-cased locale code) and opens a dropdown listing the available languages. The switching logic and the choice labels live in `use-language-switch.ts`, which the phone drawer also uses for the same choices. This component only renders the menu.
- `src/app/components/AppNavBarLink.vue` — One desktop navigation-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge over the icon. Because the visible text is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).
- `src/app/components/AppNavIconButton.vue` — An icon-only navigation button (or link) that still has an accessible name. The label is used as both the tooltip text and the `aria-label`, so sighted users who don't recognise the icon and voice-control users (WCAG 2.5.3) see and say the same string. Non-prop attributes fall through to the inner `<v-btn>`, so a parent can use it as a `v-menu` activator.
- `src/app/components/AppNavMenu.vue` — A generic dropdown-menu shell built around `AppNavIconButton`. It renders a list of `AppNavItem`s as an accessible `role="menu"` behind a single icon button. It serves both the account menu and the admin menu, so both share the same keyboard and ARIA behavior.
- `src/app/components/AppNavPinnedButton.vue` — Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus an optional short live detail text (e.g. a cart total) that is hidden on the narrowest screens. A single accessible name combines label, badge and detail, so screen-reader users get the same information at every width.
- `src/app/components/AppNavigation.vue` — The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with those contributed by enabled modules through the kernel registry, filters each section by the visitor's access, and renders the desktop bar, the account and admin menus, the `pinned` buttons beside the account menu, and the right-hand drawer. The shell does not know which domains exist, so removing a module removes its menu entry too.
- `src/app/components/app-nav-item.ts` — Defines the `AppNavItem` interface, the shape of one navigation entry already resolved for the current visitor (translated, locale-prefixed, counted). It lives in a plain `.ts` file, not inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That produced `no-unsafe-*` noise in the components that used it. The module comment says two components import it from here.
- `src/app/components/use-focus-tooltip.ts` — A Vue composable that manages the open state of a nav button's tooltip using keyboard focus, instead of `v-tooltip`'s built-in `open-on-focus`. It is shared by the icon button and the pinned button, which differ in content but not in tooltip behavior.
- `src/app/components/use-language-switch.ts` — A Vue composable that backs language switching in the app. Both the language menu in the bar and the language entries in the phone drawer use it. It exposes the available languages, the active locale, each choice's label, and a single action that switches language by routing only.
- `src/app/dev/DevelopmentPanel.vue` — The development panel shown on the Home page. It lists what the app does module by module, links to where each feature can be opened, and shows the local services around the app (API, mail, webhook receiver, statistics). `Home.vue` loads it, and the module `devBlocks` data it reads is declared only in development, so production builds carry neither the panel nor its data. It only reads existing state (the registry, the router and the session) and never asks for anything.
- `src/app/dev/core-functions.ts` — Declares, as plain data, the "kernel and infrastructure" block shown in the development panel (`DevelopmentPanel.vue`). The panel renders one block per enabled module (each module declares its own via `devBlocks` in its `module.ts`), plus this one last. It covers functionality that belongs to no module and is identical on every tier. Text is in English on purpose, since the panel has no locale key.
- `src/app/forget-viewer-queries.ts` — Ensures the next signed-in person never sees data cached for the previous one. When the signed-in viewer leaves or is replaced, it empties the shared TanStack query cache and clears held `ETag`s. Query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. It covers the query cache for every module, so CRUD modules need no code of their own.
- `src/app/guards/authentications.ts` — Route access control for the router. It defines the types a route uses to declare who may enter it (`meta.access`, `meta.can`), and provides two guard functions: one that silently restores the session, and one that enforces the route's requirement and redirects blocked visitors with a notification. The actual allow/deny decision is delegated to `canAccess`, which the router guard, the nav and the History link all share, so reachability and visibility cannot disagree.
- `src/app/guards/locale-choice.ts` — Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). Caches that hold server text are keyed on the active locale (`dependsOn` in the store), so switching here needs no cleanup step.
- `src/app/layouts/LayoutDefault.vue` — The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it is mounted once rather than per view, the focus handoff after navigation lives in the `afterEach` hook in `src/app/router/index.ts`, not in this file's `onMounted`.
- `src/app/router/anchor.ts` — Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll-to-fragment would otherwise find nothing.
- `src/app/router/announcer.ts` — Holds small router-owned state for accessibility. It tracks the last navigation's page title for a visually-hidden live region, so screen-reader users hear page changes (WCAG 4.1.3). It also holds a one-shot flag for moving focus to the main landmark after a real page change. It is deliberately a module-level ref and flag rather than a store, because only the router writes this state and a single layout component reads it.
- `src/app/router/index.ts` — Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route comes from enabled modules through the kernel registry, so the file names no domain. Navigation guards restore the session, enforce `meta.access` and sync the i18n locale. `afterEach` sets the tab title, the a11y announcement and focus.
- `src/app/router/navigation.ts` — Defines the sign-in and sign-up route names and helpers that build "continue here after login" router locations. The route names are plain strings, not typed route names, because the account module that declares them may be absent from a given build. Callers therefore check `router.hasRoute` before using them.
- `src/app/router/oauth-callback.ts` — Builds the localised router location for the backend's locale-less `/oauth/callback` redirect. Because `NODE_FRONTEND_URL` names only an origin, the visitor's language comes back as a `?locale=` query parameter (saved by the backend at the start of the OAuth round trip). This file turns that into a proper `OAuthCallback` route location with a locale param.
- `src/app/router/stale-deploy.ts` — Recovers from a stale deployed build: an open tab whose asset manifest was replaced by a newer deploy, so its next lazily-imported route chunk 404s. Vite reports this as a `vite:preloadError` event. The fix is to reload the page once. The retry is capped at one so a genuinely broken build still reaches the error page instead of reloading forever.
- `src/app/tours/AppTourHost.vue` — A render-nothing Vue component (`<span hidden />`) that decides when an onboarding tour opens. It handles two triggers: the first sign-in on a browser opens the `welcome` tour once, and a `?tour=<id>` query parameter opens that tour on any route. The "?" button and the account menu use the same parameter to request a tour.
- `src/app/tours/catalogue.ts` — Defines the guided-tour catalogue: which tours exist, their versions, and the steps owned by the shell itself (the app bar). It merges these with tours and steps declared by enabled modules and filters out steps that cannot be shown. It contains pure functions only (see `docs/understand/tours.md`).
- `src/app/tours/use-tour.ts` — The single place that touches driver.js. It exposes a `useTour()` composable whose `startTour(id)` builds a tour's steps (dropping anchors not on screen), translates them, shows them, and records the tour as seen. driver.js and its stylesheet are dynamically imported on first use, so they stay out of the boot bundle. Further docs: `docs/understand/tours.md`.
- `src/app/utils/branding.ts` — Resolves the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden at runtime in a running container, so renaming the app needs no source edits.
- `src/app/utils/error-messages.ts` — Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text, such as a stale chunk's URL or a caught `Error.message`. Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file holds the single predicate that its consumers use, so they cannot disagree about what counts as "known".
- `src/app/views/Error.vue` — Generic error page view. It shows the status and message that the router redirected with, translated through i18n, and gives the user a button back to the Home route.
- `src/app/views/Home.vue` — The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders the development panel.
- `src/app/vue-error-handler.ts` — Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` (wired in `main.ts`). When a component's render, setup, or watcher throws and nothing downstream catches it, this logs the error, reports it to Faro through the observability store, and shows the visitor a generic error notification instead of leaving a blank page.

---
[[target-repo_INDEX|← target-repo index]]

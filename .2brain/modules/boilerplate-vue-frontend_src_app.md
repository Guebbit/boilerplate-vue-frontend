---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/app/
files: 32
updated: 2026-12-29T05:18:18.309159+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell: the part of the front end that belongs to no domain module. It builds the router and its guards, provides the page layout and navigation, and handles cross-cutting concerns (session cleanup, error handling, analytics consent, health status, guided tours, branding). Domain features are contributed by enabled modules through the kernel registry, so this module names no domain itself.

## Key parts

- **Router (`router/`)**
  - `index.ts` builds the Vue Router instance. Every route sits under `/:locale`, and domain routes come from the registry. It installs the guards and the after-navigation hooks for tab title, a11y announcement and focus.
  - `navigation.ts` and `oauth-callback.ts` build sign-in/sign-up and OAuth-callback locations, including the `?continue=` return query.
  - `announcer.ts` holds the live-region title and the focus-handoff flag.
  - `anchor.ts` waits for `#fragment` targets that render lazily.
  - `stale-deploy.ts` reloads once when a lazy chunk 404s after a new deploy.
  - `fresh-page.ts` forces a fresh page load when the viewer goes from somebody to nobody. It also replays leftover toasts.
- **Guards (`guards/`)**
  - `authentications.ts` restores the session silently and enforces `meta.access` and `meta.can`. It also types `RouteMeta`.
  - `locale-choice.ts` syncs the i18n locale with `:locale`, loads dictionaries and redirects bad or wrongly cased tags.
- **Layout and views (`layouts/`, `views/`)**
  - `LayoutDefault.vue` is the single shell for all routes: skip link, health banner, navigation, hero, footer, dialog host, toasts and `<RouterView />`.
  - `Home.vue` renders whatever modules put in the `home` slot.
  - `Error.vue` is the generic error page.
- **Navigation and shell components (`components/`)**
  - `AppNavigation.vue` merges shell and module nav entries, filters them by route access, and renders the desktop bar, the account and admin menus, pinned buttons and the phone drawer.
  - `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu` and `AppNavPinnedButton` are the building blocks.
  - `app-nav-item.ts` defines the `AppNavItem` type. `use-focus-tooltip.ts` and `use-language-switch.ts` are shared composables.
  - `AppLanguageSwitcher`, `AppHealthBanner` and `AppAnalyticsConsentBanner` are the other shell widgets.
- **Tours (`tours/`)**
  - `catalogue.ts` holds pure functions defining the tours and merging module-contributed steps.
  - `use-tour.ts` is the only code that touches driver.js, which it loads lazily.
  - `AppTourHost.vue` decides when a tour opens: first sign-in or `?tour=<id>`.
- **Dev panel (`dev/`)**: `DevelopmentPanel.vue` and `core-functions.ts`. The panel is development-only, appears on Home, and lists each module's `devBlocks` plus a block for the kernel and infrastructure.
- **Cross-cutting files**
  - `forget-viewer-queries.ts` clears the TanStack query cache and held ETags when the viewer changes.
  - `vue-error-handler.ts` is the last-resort handler that reports to Faro and shows a generic notification.
  - `utils/branding.ts` reads the product name and logo from `VITE_APP_NAME` and `VITE_APP_LOGO`.
  - `utils/error-messages.ts` decides which error messages may be shown verbatim.

## How it connects

- **`src/kernel/`**: The shell depends on the kernel registry for module-contributed routes, nav entries, `home` slot components, tour definitions and dev blocks. Route access decisions are delegated to `canAccess` in `src/kernel/route-access.ts`. The router guard, the nav and the History link share it, so what is reachable matches what is shown.
- **`src/infrastructure/` and `src/infrastructure/utils/`**: These are listed as dependencies. The shell's integrations with them include the i18n locale loading, session and viewer state, query cache and ETags, toasts, Faro error reporting and analytics (Umami/Faro) consent. The provided evidence doesn't say which infrastructure files supply each of these.

## Where to start

- `router/index.ts`: it shows how the shell wires the registry, guards and navigation hooks together.
- `layouts/LayoutDefault.vue`: it shows what every page is composed of, and leads into `AppNavigation.vue`.

## Connected modules
```mermaid
flowchart LR
    m_src_app["src/app/"]
    m_src_infrastructure["src/infrastructure/<br/>11 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_app --- m_src_infrastructure
    m_src_app --- m_src_infrastructure_utils
    m_src_app --- m_src_kernel
    style m_src_app stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `src/app/components/AppAnalyticsConsentBanner.vue` — A Vue single-file component that renders the analytics-consent banner, pinned to the bottom edge of the viewport. It appears only when analytics consent is enabled (Umami or Faro configured) and either the choice is still unknown or the footer's "privacy choices" link reopened it. It can also show a second state: this browser still says yes while the account says no. A single answer covers usage statistics, plus crash reports when Faro is configured.
- `src/app/components/AppHealthBanner.vue` — A thin presentational banner that probes the API's liveness endpoint and shows a "degraded" warning bar when the API is unreachable. It is deliberately not an error page: the app still renders much without a backend (bundled dictionaries, cached pages).
- `src/app/components/AppLanguageSwitcher.vue` — App-bar language-switcher menu. It shows a button with the current locale code (e.g. "EN") that opens a dropdown listing the available languages. Switching logic and choice labels live in `use-language-switch.ts`, which the phone drawer also uses, so both surfaces offer the same choices.
- `src/app/components/AppNavBarLink.vue` — A single desktop nav-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge on the icon. Because the visible label is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).
- `src/app/components/AppNavIconButton.vue` — An icon-only navigation button (or link) that still has an accessible name. The label is used both as `aria-label` and as tooltip text, so sighted users who don't recognise the icon and voice-control users see and say the same string (WCAG 2.5.3). It also works as a `v-menu` activator, because undeclared attributes fall through to the inner `<v-btn>`.
- `src/app/components/AppNavMenu.vue` — A generic dropdown-menu shell around `AppNavIconButton`. It renders a list of `AppNavItem`s as a `role="menu"` behind a single icon button, and is used for both the account menu and the admin menu so they share one keyboard and accessibility contract.
- `src/app/components/AppNavPinnedButton.vue` — Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus a short live detail text (e.g. a cart total) that is hidden on the narrowest screens. It wraps everything in a tooltip and gives the button a single accessible name covering label, count and detail, so screen-reader users get the same information sighted users see at any width.
- `src/app/components/AppNavigation.vue` — The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with entries contributed by enabled modules through the kernel registry. It filters them by route access and renders them as the desktop bar, the account and admin menus, `pinned` buttons beside the account menu, and the right-hand drawer.
- `src/app/components/app-nav-item.ts` — Defines the `AppNavItem` interface: a plain-data description of one navigation entry, already resolved for the current visitor (translated, locale-prefixed, counted). It lives in its own `.ts` file, rather than inside a `.vue` SFC, because a type exported from an SFC can't always be resolved by TypeScript-ESLint's type-aware rules. That caused `no-unsafe-*` noise once `allowComponentTypeUnsafety` stopped hiding it.
- `src/app/components/use-focus-tooltip.ts` — A composable that drives the open state of a nav button's tooltip from keyboard focus, rather than relying on `v-tooltip`'s own `open-on-focus` wiring. It exists so the icon button and the pinned button can share identical tooltip behavior, even though they differ in what they display.
- `src/app/components/use-language-switch.ts` — A Vue composable that handles switching the app's language. It provides the single routing step that performs the switch and the label for each language choice. The language menu in the bar and the language entries in the phone drawer both use it.
- `src/app/dev/DevelopmentPanel.vue` — The development panel shown on the Home page. It lists what the app does module by module, where to open each feature, and the local services around the app (API, mail, webhook receiver, statistics). It is loaded by `Home.vue` in development only, so production builds include neither this component nor the modules' `devBlocks` data. It only reads state the app already holds (registry, router, session) and asks for nothing.
- `src/app/dev/core-functions.ts` — Declares, as plain data, the development panel block for the part of the app that belongs to no module: the kernel and infrastructure. The panel draws one block per enabled module (each declared in that module's `module.ts` via `devBlocks`), then this one last. It is the same on every tier. Text is English on purpose, since the panel carries no locale key.
- `src/app/forget-viewer-queries.ts` — Makes sure the next signed-in person never sees data cached for the previous one. Toolkit query keys carry no viewer and `staleTime` is an hour, so without this a list one person read would be served to the next with no request. When the signed-in viewer leaves or is replaced, it empties the shared TanStack query cache and drops held `ETag`s for every module, so CRUD modules need no code of their own.
- `src/app/guards/authentications.ts` — Route access control for the router. It provides the global guard logic that enforces each route's `meta.access` and `meta.can`, and a silent session-restore step that runs before it. It also augments vue-router's `RouteMeta` type so those fields (and some layout/title fields) are typed. Access decisions are delegated to `canAccess` (`src/kernel/route-access.ts`), which the router guard, the nav and the History link share, so what is reachable and what is shown agree.
- `src/app/guards/locale-choice.ts` — Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). It runs no cleanup on a locale switch, so a screen whose server text must follow the language has to re-read that text itself.
- `src/app/layouts/LayoutDefault.vue` — The single page shell the router mounts once for every route under `/:locale`. It renders the skip link, health banner, navigation, page hero, footer, dialog host, toast stack and loading indicators, with `<RouterView />` in the middle for the matched page. Because it mounts once rather than per view, the focus handoff lives in `router/index.ts`'s `afterEach` and not in `onMounted` here.
- `src/app/router/anchor.ts` — Provides a helper that waits for the element named by a link's `#fragment` to appear in the DOM. Lazy components (a slot's item, a chunk loaded on first visit) render after the route does, so the router's scroll would otherwise find nothing to scroll to.
- `src/app/router/announcer.ts` — Holds small router-owned state for accessibility: the last navigation's page title (rendered in a visually-hidden live region so screen-reader users hear page changes, WCAG 4.1.3) and a one-shot flag for moving focus to the main landmark after a real page change. It is kept as module-level state rather than in a store because only the router writes it and the layout reads it.
- `src/app/router/fresh-page.ts` — Ensures a page never outlives the person it was for. When the session's viewer goes from somebody to nobody (in this tab or another), the app loads a fresh page from the server so everything held in memory is discarded. It also replays toast messages that the previous page left behind. It is the single place where every end of a session is handled: one watch on the viewer and one router navigation guard.
- `src/app/router/index.ts` — Builds and exports the app's Vue Router instance. All routes live under a `/:locale` prefix, and every domain route is contributed by enabled modules through the kernel registry, so this file names no domain. It also installs the guards and navigation hooks that restore the session, enforce `meta.access`, sync the i18n locale, and set the tab title, a11y announcement and focus after navigation.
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

---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/app/
files: 31
updated: 2026-12-19T06:52:44.404308+00:00
---

# src/app/

## Purpose

`src/app/` is the application shell. It owns the pieces that exist on every build, whatever domain modules are enabled: the router and its guards, the page layout, navigation, the Home and Error views, onboarding tours, and global error handling. It names no domain itself. Routes, nav entries, tours and Home content are contributed by enabled modules through the kernel registry, so removing a module also removes its menu entry.

## Key parts

- **Layout (`layouts/LayoutDefault.vue`)**: the single shell mounted once for every route under `/:locale`. It renders the skip link, health banner, navigation, hero, footer, dialog host, toasts and loading indicators, with `<RouterView />` in the middle.
- **Router (`router/`)**:
  - `index.ts` builds the router. All routes sit under `/:locale`, domain routes come from modules, and the guards restore the session, enforce `meta.access` and sync the locale. Its `afterEach` hook sets the tab title, the a11y announcement and focus.
  - `announcer.ts` holds the live-region title and the focus-after-navigation flag.
  - `anchor.ts` waits for `#fragment` targets that render lazily.
  - `navigation.ts` builds sign-in and sign-up "continue after login" locations.
  - `oauth-callback.ts` localises the backend's locale-less OAuth redirect.
  - `stale-deploy.ts` reloads once when a lazy chunk 404s after a new deploy.
- **Guards (`guards/`)**:
  - `authentications.ts` defines `meta.access` and `meta.can`, restores the session silently, and redirects blocked visitors with a notification. The allow/deny decision is delegated to `canAccess`, which the nav and the History link also use.
  - `locale-choice.ts` keeps the i18n locale in step with `:locale`. It loads the bundled dictionary plus remote overrides, and it redirects missing, unsupported or wrongly cased locales.
- **Navigation (`components/`)**:
  - `AppNavigation.vue` merges shell and module nav entries, filters them by visitor access, and renders the desktop bar, account and admin menus, pinned buttons and the phone drawer.
  - `AppNavBarLink`, `AppNavIconButton`, `AppNavMenu` and `AppNavPinnedButton` are the building blocks. Each has an accessible name.
  - `app-nav-item.ts` defines the `AppNavItem` type, kept outside any SFC for TypeScript-ESLint.
  - `use-focus-tooltip.ts` handles tooltip state on focus.
  - `AppLanguageSwitcher.vue` and `use-language-switch.ts` handle language switching, which works by routing only.
- **Banners (`components/`)**: `AppHealthBanner.vue` shows a "degraded" warning when the API is unreachable. `AppAnalyticsConsentBanner.vue` asks for analytics consent, and only when Umami or Faro is configured.
- **Views (`views/`)**: `Home.vue` renders whatever modules put in the `home` slot. `Error.vue` shows the redirected status and message.
- **Tours (`tours/`)**: `catalogue.ts` holds pure functions that merge shell and module tours. `use-tour.ts` is the only code that touches driver.js, which it lazy-loads. `AppTourHost.vue` opens the `welcome` tour on first sign-in, or any tour from `?tour=<id>`.
- **Session and errors**:
  - `forget-viewer-queries.ts` clears the TanStack query cache and held ETags when the viewer changes, so the next person never sees the previous person's data.
  - `vue-error-handler.ts` is the last-resort `app.config.errorHandler`. It logs, reports to Faro and shows a generic notification.
  - `utils/error-messages.ts` decides which error messages are safe to display.
  - `utils/branding.ts` resolves the product name and logo from `VITE_APP_NAME` and `VITE_APP_LOGO`.
- **Development (`dev/`)**: `DevelopmentPanel.vue` and `core-functions.ts` give the Home-page dev panel. It lists each module's `devBlocks` plus the kernel block. It is development-only and absent from production builds.

## How it connects

- **Module registry**: the shell reads routes, nav items, tours, Home components and dev blocks from enabled modules through the kernel registry. It does not import domain code directly.
- **`src/modules/account/`**: the shell refers to the account module's sign-in, sign-up and OAuth callback routes by plain-string names, because that module may be absent. Callers check `router.hasRoute` first. The account menu and session restore also depend on it.
- **`src/infrastructure/`** (including `utils/`): supplies the shared services the shell uses. The evidence names the query cache, i18n, observability/Faro, notifications and the session. The shell's `main.ts` wires `vue-error-handler.ts` in.
- **`src/` and the repository root**: `main.ts` at `src/` wires `vue-error-handler.ts`. Root-level deployment configuration supplies the branding variables. The `docs/understand/tours.md` guide covers the tours.

## Where to start

- `router/index.ts`: shows how routes, guards, locale handling and post-navigation focus fit together, and how modules plug into the shell.
- `layouts/LayoutDefault.vue`, then `components/AppNavigation.vue`: show what every page renders and how modules contribute nav entries.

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
- `src/app/components/AppAnalyticsConsentBanner.vue` — A guest analytics-consent banner pinned to the bottom of the viewport. It appears while the consent choice is `unknown`, or after the footer's "privacy choices" link reopens it, and only when Umami or Faro is configured. A single answer covers all analytics, so the text names usage statistics always, and crash reports and page speed when Faro is configured.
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
- `src/app/forget-viewer-queries.ts` — Makes sure the next signed-in person never sees data cached for the previous one. When the signed-in viewer leaves or is replaced, this file empties the shared TanStack query cache and clears all held `ETag`s. This is needed because toolkit query keys carry no viewer and `staleTime` is an hour, so cached lists would otherwise be served to the next person with no request. It applies to every module, so a CRUD module needs no code of its own.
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
- `src/app/tours/use-tour.ts` — The only module that touches driver.js. It exposes a `useTour()` composable that assembles a tour's steps from the catalogue, drops steps whose anchors are not on screen, translates them, shows them, and records the tour as seen. driver.js and its CSS are loaded with dynamic `import()` on first use, so they stay out of the boot bundle. The file's header points to `docs/understand/tours.md`.
- `src/app/utils/branding.ts` — Resolves the two values a derived project changes to look like its own: the product name and the logo. Both come from deployment configuration (`VITE_APP_NAME`, `VITE_APP_LOGO`) and can be overridden at runtime in a running container, so renaming the app needs no source edits.
- `src/app/utils/error-messages.ts` — Decides which error-page messages may be shown as themselves and which must be replaced by one generic key. A router error's message can be free-form text, such as a stale chunk's URL or a caught `Error.message`. Showing it verbatim would leak implementation details into the page, the URL and Umami's pageview. This file holds the single predicate that its consumers use, so they cannot disagree about what counts as "known".
- `src/app/views/Error.vue` — Generic error page view. It shows the status and message that the router redirected with, translated through i18n, and gives the user a button back to the Home route.
- `src/app/views/Home.vue` — The Home page view. It is an empty shell that renders whatever components modules contribute to the `home` slot. With no contributions, the page shows only the layout hero (`home-page.page-title`). In development builds it also renders a development panel.
- `src/app/vue-error-handler.ts` — Provides the Vue app's last-resort error handler, intended for `app.config.errorHandler` (wired in `main.ts`). When a component's render, setup, or watcher throws and nothing downstream catches it, this logs the error, reports it to Faro through the observability store, and shows the visitor a generic error notification instead of leaving a blank page.

---
[[target-repo_INDEX|← target-repo index]]

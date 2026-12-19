---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-19T06:52:54.463237+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: everything that isn't a feature screen but that features depend on. It covers the shared query client, runtime and public backend configuration, the session store, telemetry and consent, and the small browser-persistence helpers (cookies, localStorage). It also holds the SSE wrapper, the runtime i18n override fetchers, and the registry of static prose pages.

## Key parts

- **Session and access**
  - `session.ts` is the Pinia store for the signed-in viewer. It holds a minimal projection of the user and two CASL abilities (tenant and platform).
  - It also defines the `SessionCredential` contract. A module implements this contract to prove a session. The token, cookie, refresh, idle and sign-out logic lives in that module, not here. With no credential registered, everyone is a guest.
- **Configuration**
  - `config.ts` loads the backend's public pre-sign-in config once from `GET /config` and holds it in a module-level ref. It covers session mode, OAuth providers, antibot, operator and Terms version. It does not read anything owned by the removable shop module.
  - `runtime-config.ts` reads deployment values that a container can override after the image is built, through `window.__APP_CONFIG` from a generated `config.js`. It falls back to `import.meta.env.VITE_*` in dev, tests and `vite preview`.
- **Data and transport**
  - `query-client.ts` defines the single shared TanStack `QueryClient`. Sharing it enables cross-resource cache invalidation by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It registers a listener per typed event and JSON-parses frames, dropping frames that fail to parse. With contract validation on, it also drops frames that don't match the AsyncAPI schema. It reopens the connection when the browser closes it for good.
  - `locale-overrides.ts` fetches the API's language manifest and per-locale message overrides. Every function resolves to a safe default and never rejects.
- **Observability and consent**
  - `observability/config.ts` has pure env readers for Grafana Faro and Umami. An unset variable means that back-end is off.
  - `observability/store.ts` (`useObservabilityStore`) puts both lazily initialised SDKs behind one consent-gated API. Neither SDK is told who the visitor is.
  - `analytics-consent.ts` holds the `unknown` / `granted` / `denied` consent state and persists a guest's answer in a first-party cookie. It drives the consent banner, Umami, Faro and the browsing events.
- **Browser persistence**
  - `browser-storage.ts` is the single inventory of every cookie and storage key the app leaves in the browser. The privacy page's `#cookies` table renders it.
  - `theme-preference.ts` stores the light/dark override in a cookie.
  - `tour-seen.ts` stores which guided tours have been shown. It uses a localStorage JSON record that expires six months after its last change.
- **Static pages**
  - `static-pages.ts` is the source of truth for the terms, privacy and legal pages. It also maps a page name to its router route name.

## How it connects

- **`src/app/`**: The router, footer and pages read `static-pages.ts`. The boot theme comes from `theme-preference.ts`, and the navigation toggle writes it back. The session, config and observability pieces are shared app-level services.
- **`src/modules/locales/`**: `locale-overrides.ts` provides the runtime half of the i18n dictionaries. It lives here, not in `@/i18n`, because it depends on the app's generated `@api` contract, which the extractable i18n tier must not import.
- **`src/infrastructure/utils/`**: A sibling utility module that the dependency graph links to this one. The evidence here doesn't show which files use it.
- **`scripts/lighthouse/`**: The dependency graph links it to this module, but the evidence here doesn't say how.
- **External packages and contracts**: The cookie helpers use `getCookie`/`setCookie` from `@guebbit/js-toolkit`. Modules plug into `session.ts` through `SessionCredential`. `runtime-config.ts` depends on the Docker entrypoint and nginx setup that generate `config.js`.

## Where to start

- `session.ts`: it defines the `SessionCredential` contract and the abilities that gate screens.
- `browser-storage.ts`: it shows everything the app persists in a browser. It is also the pattern that `analytics-consent.ts`, `theme-preference.ts` and `tour-seen.ts` follow.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_infrastructure --- m_scripts_lighthouse
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_locales
    style m_src_infrastructure stroke-width:3px
```

[[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics-consent state (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same approach `session.ts` uses for `rememberMe`. The answer drives the consent banner, Umami, Faro and the browsing events sent to Umami. It applies only when Umami or Faro is configured.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. Purpose and lifetime text are not stored here. They are translation keys under `browser-storage.rows.<id>`, so they can be edited at runtime like any other text.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-sign-in) configuration once from `GET /config` and holds it in a module-level Vue ref. The config covers the session mode (`session`), OAuth providers (`oauthProviders`), the antibot challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). It replaces three separate calls with one shared request. It deliberately reads nothing owned by the removable shop module, because `GET /shop` is that module's own call.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser's `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and drops frames that fail to parse. With contract validation on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It also reopens the connection when the browser closes it for good, which the browser doesn't recover from by itself.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the API's language manifest and per-locale message overrides. Bundled `src/locales/*.json` files are the offline default; the API stores edited overrides that are merged on top per key. Every function resolves to a safe default and never rejects, so a slow, old or absent API can't block rendering or a locale switch. It lives in the app rather than `@/i18n` because it depends on the app's own generated `@api` contract, which the extractable i18n tier must not import.
- `src/infrastructure/observability/config.ts` — Pure environment-variable readers for the two telemetry back-ends, Grafana Faro and Umami. Each reader returns `undefined` when its required variable is unset, which serves as the single opt-in switch. A build with neither back-end configured ships the code but makes no telemetry calls.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that puts two independent, lazily-initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser talks only to Grafana Alloy's Faro receiver, which fans out to Loki, Tempo and Prometheus. A single store avoids init-order problems and can be called from components as well as non-setup contexts (stores, router), provided the call is inside a function. Both SDKs are consent-gated, and neither is ever told who the visitor is (`setUser` and `identify` are never called).
- `src/infrastructure/query-client.ts` — Defines the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what enables cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — Single place to read deployment values that a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the bundle loads. In dev, unit tests and `vite preview` no `config.js` exists, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that screens are gated on. It also defines the `SessionCredential` contract a module implements to prove a session. The proof itself (token, cookie, refresh, idle, sign-out) lives in that module, not here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for converting a page name into its router route name. The router, footer, and pages that cross-link siblings all read from here, so the mapping lives in one place.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie, using `getCookie`/`setCookie` from `@guebbit/js-toolkit`. It uses a cookie rather than `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the navigation toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour isn't repeated. State lives in `localStorage` as a single JSON record `{ savedAt, keys }`. It is treated as a remembered interface choice, so no consent is needed. The record is per browser (a new device sees the tour again) and expires six months after its last change. See `docs/understand/tours.md`.

---
[[target-repo_INDEX|← target-repo index]]

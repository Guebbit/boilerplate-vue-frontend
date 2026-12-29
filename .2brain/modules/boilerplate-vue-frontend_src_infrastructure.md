---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-29T06:22:56.845878+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: shared clients, configuration, browser-side persistence, session and consent state, and telemetry. Feature code reads these pieces instead of rebuilding them. Each file is a single source of truth for one concern, such as the cookie inventory, static page names, the query client or the runtime config.

## Key parts

- **Configuration**
  - `runtime-config.ts` reads deployment values from `window.__APP_CONFIG`, which a container-generated `config.js` sets. It falls back to `import.meta.env.VITE_*` in dev, tests and `vite preview`.
  - `config.ts` loads the backend's public config (session mode, OAuth providers, antibot, operator, Terms version) once from `GET /config` into a shared Vue ref. It deliberately reads nothing owned by the shop module.
- **Session and permissions**
  - `session.ts` is a Pinia store with a minimal projection of the signed-in viewer and the tenant and platform CASL abilities. It doesn't decide what proves a session. A module registers that as its `session` credential, and with none registered the app is a guest.
- **Consent and observability**
  - `analytics-consent.ts` holds the `unknown`/`granted`/`denied` consent state. Guest answers persist in a cookie, and a signed-in account's own answer overrides it.
  - `observability/config.ts` has pure env readers for Grafana Faro and Umami. An unset variable returns `undefined`, which is the opt-in switch.
  - `observability/store.ts` is the `useObservabilityStore` Pinia store. It lazily initialises both SDKs behind one API, and both are consent-gated.
- **Browser persistence**
  - `browser-storage.ts` is the inventory of every cookie and storage key the app leaves in a browser, including backend-set cookies. The privacy page's `#cookies` table renders it.
  - `theme-preference.ts` stores the light/dark override in a cookie.
  - `tour-seen.ts` records shown tours in `localStorage`. The record expires six months after its last change.
- **Data access**
  - `query-client.ts` is the single shared TanStack `QueryClient`. It enables cross-resource cache invalidation by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It parses frames and drops malformed ones. When `VITE_VALIDATE_RESPONSES` is on, it also validates payloads against AsyncAPI schemas. It reopens the source after a refused reconnect.
  - `locale-overrides.ts` fetches the API's language manifest and per-locale message overrides. It never rejects and falls back to safe defaults, so the bundled locale files stay the offline default.
- **Content routing**
  - `static-pages.ts` lists the prose pages (terms, privacy, legal) and maps page names to router route names. The router, footer and sibling pages all read it.

## How it connects

- **`src/app/`**: the app layer is connected to this module in the dependency graph. The files here are written to be consumed by the router, footer, banner, navigation toggle and screens. For example, `static-pages.ts` serves the router and footer, and the theme cookie is read at boot before first paint. The evidence doesn't show which `src/app/` files import what.
- **`src/infrastructure/utils/`**: a sibling submodule connected in the graph. Its contents aren't described here.
- **`scripts/lighthouse/`**: listed as connected in the dependency graph. The evidence doesn't say how.
- **External packages**: cookie persistence uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`. `locale-overrides.ts` depends on the app's generated `@api` contract, and that dependency is why it lives here rather than in the extractable `@/i18n` tier.
- **Deployment**: `runtime-config.ts` relies on `docker/docker-entrypoint.d/` and `docker/nginx.conf`.

## Where to start

- `browser-storage.ts` shows everything the app stores in a visitor's browser and where each item is defined.
- `session.ts` and `analytics-consent.ts` define the state that gates screens and tracking. Read `observability/store.ts` after them to see how consent drives telemetry.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_infrastructure --- m_scripts_lighthouse
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    style m_src_infrastructure stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) and turns it into tracker behavior. Guest answers persist in a first-party cookie via `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` persists `rememberMe`. A signed-in account's own answer overrides the cookie. The file exists so the banner, footer link, HTTP header, Umami and Faro all follow one consent state.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. Purpose and lifetime text are not stored here. They are translation keys under `browser-storage.rows.<id>`, so they can be edited at runtime like any other text.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-sign-in) configuration once from `GET /config` and holds it in a module-level Vue ref. The config covers the session mode (`session`), OAuth providers (`oauthProviders`), the antibot challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). It replaces three separate calls with one shared request. It deliberately reads nothing owned by the removable shop module, because `GET /shop` is that module's own call.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser's `EventSource`. It opens one SSE connection and registers a listener per typed event name. It JSON-parses each frame and drops frames that fail to parse. When contract validation is on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It is the SSE counterpart of `orvalMutator`'s response validation and sits behind the same `VITE_VALIDATE_RESPONSES` flag. It also reopens the source after a refused reconnect, which the browser doesn't retry.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the API's language manifest and per-locale message overrides. Bundled `src/locales/*.json` files are the offline default; the API stores edited overrides that are merged on top per key. Every function resolves to a safe default and never rejects, so a slow, old or absent API can't block rendering or a locale switch. It lives in the app rather than `@/i18n` because it depends on the app's own generated `@api` contract, which the extractable i18n tier must not import.
- `src/infrastructure/observability/config.ts` — Pure environment-variable readers for the two telemetry back-ends, Grafana Faro (frontend tracing and errors) and Umami (analytics). Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch `store.ts` checks. A build with neither back-end configured ships the code but calls nothing.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that puts two independent, lazily initialised telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser talks only to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. Using a store avoids init-order problems with module-level singletons. It can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function. Both SDKs are consent-gated.
- `src/infrastructure/query-client.ts` — Defines the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what enables cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — Single place to read deployment values that a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the bundle loads. In dev, unit tests and `vite preview` no `config.js` exists, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in, plus the two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for converting a page name into its router route name. The router, footer, and pages that cross-link siblings all read from here, so the mapping lives in one place.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie, using `getCookie`/`setCookie` from `@guebbit/js-toolkit`. It uses a cookie rather than `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the navigation toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour isn't repeated. State lives in `localStorage` as a single JSON record `{ savedAt, keys }`. It is treated as a remembered interface choice, so no consent is needed. The record is per browser (a new device sees the tour again) and expires six months after its last change. See `docs/understand/tours.md`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

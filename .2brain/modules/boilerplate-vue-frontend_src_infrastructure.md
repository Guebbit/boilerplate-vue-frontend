---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-24T23:38:01.862354+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: the shared state, configuration, browser-side persistence and network clients that every feature module builds on. It covers who is signed in, what the backend and the deployment say about the app, what the app stores in the visitor's browser, and how telemetry is gated. It does not own feature or shop data.

## Key parts

- **Session and access**
  - `session.ts` is a Pinia store with a minimal projection of the signed-in viewer and the two CASL abilities (tenant and platform) that screens are gated on. It doesn't decide what proves a session. Modules register a `session` credential, and with none registered the app is a guest everywhere.
- **Configuration**
  - `config.ts` loads the backend's public pre-login config from `GET /config` once per tab. This covers session handling, OAuth providers, antibot, operator and Terms version. All readers share one request through `loadConfig`.
  - `runtime-config.ts` is the single reader for container-overridable deployment values. It reads `window.__APP_CONFIG` from a generated `config.js` and falls back to `import.meta.env.VITE_*` in dev, tests and `vite preview`.
- **Data and network clients**
  - `query-client.ts` exports the single shared TanStack `QueryClient`, so cache invalidation works across resources by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It parses typed events, optionally validates them against the AsyncAPI schema (the same `VITE_VALIDATE_RESPONSES` switch as `orvalMutator`), and reopens dropped connections.
  - `locale-overrides.ts` fetches the language manifest and per-locale message overrides from the API. These merge over the bundled `src/locales/*.json`. Its functions never reject, so the bundled files stay the offline floor.
- **Consent, privacy and browser storage**
  - `analytics-consent.ts` is a Pinia store for `unknown` / `granted` / `denied` consent. A guest's answer is kept in a first-party cookie, and a signed-in account's own answer outranks it. It controls whether Umami and Faro load.
  - `browser-storage.ts` is the single inventory of every cookie and storage key the app leaves in the browser, including backend-set cookies. The privacy page `#cookies` table renders it, and the text for each row comes from translation keys.
  - `theme-preference.ts` stores the light/dark override in a cookie. The boot theme reads it before first paint.
  - `tour-seen.ts` records which guided tours have been shown, as one JSON record in `localStorage`. It needs no consent and is per browser.
- **Observability** (`observability/`)
  - `config.ts` holds pure env readers for Grafana Faro and Umami. Each returns `undefined` when its variable is unset, which is the opt-in switch.
  - `store.ts` is `useObservabilityStore`. It puts both lazily initialized SDKs behind one API: Faro for errors, tracing and web-vitals, Umami for product analytics. It can be called from components, stores and the router.
- **Static pages**
  - `static-pages.ts` is the single source for the terms, privacy and legal pages and the page-name to route-name mapping. The router, the footer and sibling pages all read it.

## How it connects

- `src/app/` and `src/modules/notes/` are connected to this module in the dependency graph. The session credential and the shared `QueryClient` are the points where feature modules plug in. The README-level description says `session.ts` receives credentials that modules register.
- `src/infrastructure/utils/` is a sibling sub-module in the graph.
- `locale-overrides.ts` sits here rather than in `@/i18n` because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on.
- `static-pages.ts` feeds the router and footer. The consent store gates the observability store.
- The `docs/understand/`, `docs/operate/` and `docs/reference/` pages are linked to this module. For example, `tour-seen.ts` points to `docs/understand/tours.md`, and `runtime-config.ts` relies on `docker/` entrypoint and nginx files that are described in the operate docs.
- `scripts/lighthouse/` is also linked to this module in the graph. The evidence given doesn't say how.

## Where to start

- `session.ts`: it shows the credential-registration pattern that gates the whole app.
- `browser-storage.ts`: it lists everything persisted client-side, and it shows how `analytics-consent.ts`, `theme-preference.ts` and `tour-seen.ts` fit together.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_docs_operate["docs/operate/<br/>4 files"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_infrastructure --- m_docs_operate
    m_src_infrastructure --- m_docs_reference
    m_src_infrastructure --- m_docs_understand
    m_src_infrastructure --- m_scripts_lighthouse
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_notes
    style m_src_infrastructure stroke-width:3px
```

[[boilerplate-vue-frontend_docs_operate|docs/operate/]] · [[boilerplate-vue-frontend_docs_reference|docs/reference/]] · [[boilerplate-vue-frontend_docs_understand|docs/understand/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, as `session.ts` does for `rememberMe`. The answer controls whether Umami and Faro load, and whether browsing events are sent. A signed-in account's own answer outranks the guest cookie.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. The purpose and lifetime text of each row lives in translation keys (`browser-storage.rows.<id>.purpose` / `.lifetime`), so it can be edited at runtime.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-login) configuration from `GET /config` once per tab and holds it in a module-level Vue ref. It covers session handling (`session`), OAuth providers (`oauthProviders`), the human challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). Every reader shares a single request through `loadConfig`. Shop data is not part of it: `GET /shop` belongs to the `shop` module.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and forwards the payload to a callback. When contract validation is on, it also checks each payload against the AsyncAPI schema for its event. It is the SSE counterpart to `orvalMutator`'s response validation and uses the same `VITE_VALIDATE_RESPONSES` switch. It also reopens the connection after the browser gives up on it.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the language manifest and per-locale message overrides from the API. Bundled `src/locales/*.json` files are the defaults, and API overrides merge on top per key. Every function resolves to a safe default and never rejects, so the offline bundled files remain the floor the app renders from. It lives in the app rather than `@/i18n` because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on. With no source registered, nothing here asks the network.
- `src/infrastructure/observability/config.ts` — Pure env-var readers for the two telemetry back-ends, Grafana Faro and Umami analytics. Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch the consumer checks, so a build with neither back-end configured ships the code but calls nothing.
- `src/infrastructure/observability/store.ts` — A Pinia store, `useObservabilityStore`, that puts two independent, lazily initialized telemetry SDKs behind one API. Grafana Faro handles errors, tracing and web-vitals. Umami handles product analytics. The browser only talks to Grafana Alloy's Faro receiver, and Alloy fans out to Loki, Tempo and Prometheus. A single store means there is no init-order problem, and it can be called from components and from non-setup contexts such as stores and the router, as long as the call is inside a function.
- `src/infrastructure/query-client.ts` — Defines and exports the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what allows cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — The single reader for deployment values a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the app bundle loads. In dev, unit tests and `vite preview` there is no `config.js`, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for the formula that maps a page name to its router route name. The router, the footer, and pages that cross-link their siblings all read from here, so the mapping isn't duplicated.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module docs say is used for guest consent, instead of `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour is not repeated. State lives in `localStorage` as one JSON record, `{ savedAt, keys }`. It is treated as a remembered interface choice, so it needs no consent. The record is per browser, so a new device shows the tour again. See `docs/understand/tours.md`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/
files: 11
updated: 2026-12-29T05:18:27.607579+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: the shared services and browser-facing state that other modules build on. This covers runtime and backend configuration, the shared query client, the session store, the SSE client, runtime i18n overrides, and everything the app remembers in the visitor's browser (consent, theme, seen tours). It has no feature UI of its own.

## Key parts

- **Configuration**
  - `runtime-config.ts` is the single reader for deployment values a container can override. It reads `window.__APP_CONFIG` from a generated `config.js`, and falls back to `import.meta.env.VITE_*` in dev, tests and `vite preview`.
  - `config.ts` loads the backend's public pre-login config from `GET /config` once per tab. It covers session, OAuth providers, antibot, operator and terms version. It keeps the result in a module-level Vue ref, and all readers share one request through `loadConfig`.
- **Session and data access**
  - `session.ts` is the Pinia store for the signed-in viewer. It holds a minimal user projection and the two CASL abilities (tenant and platform). It doesn't prove a session itself. Modules register a `session` credential, and with none registered the app is a guest.
  - `query-client.ts` exports the one shared TanStack `QueryClient`. The `useStructure*Api` stores use it, which allows cross-resource cache invalidation by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It registers listeners per typed event, JSON-parses frames and reopens dropped connections. With `VITE_VALIDATE_RESPONSES` on, it validates payloads against the AsyncAPI schema.
- **Browser state and privacy**
  - `analytics-consent.ts` holds consent (`unknown` / `granted` / `denied`) and drives Umami, Faro and browsing events. A guest's answer is stored in a first-party cookie, and a signed-in account's own answer outranks it.
  - `browser-storage.ts` is the single inventory of every cookie and storage key the app leaves, including backend-set cookies. The privacy page's `#cookies` table renders from it, and the purpose and lifetime text comes from translation keys.
  - `theme-preference.ts` stores the explicit light/dark override in a cookie. It's read before first paint.
  - `tour-seen.ts` records shown guided tours in `localStorage` as `{ savedAt, keys }`. It's per browser and needs no consent.
- **Content and i18n**
  - `locale-overrides.ts` fetches the language manifest and per-locale message overrides from the API. They merge over the bundled `src/locales/*.json`. Its functions never reject, so the bundled files stay the floor. It sits here because it depends on the `@api` client, which `@/i18n` must not depend on.
  - `static-pages.ts` is the source of truth for the terms, privacy and legal pages and for the page-name to route-name mapping. The router, the footer and sibling pages read from it.

## How it connects

- **`src/app/`** is the connected consumer side. The router, footer and boot logic read from here. `static-pages.ts` serves the router and footer, and `theme-preference.ts` feeds the boot theme choice. Other feature modules register their `session` credential with `session.ts`.
- **`src/infrastructure/utils/`** is the sub-module of helpers in the dependency graph.
- Outside the graph, this module uses `@guebbit/js-toolkit` cookie helpers, the `@api` client and the shared stores from vue-toolkit.

## Where to start

- `session.ts`: the central store that gates the app, and the registration point for session credentials.
- `runtime-config.ts` and `config.ts`: together they show where deployment and backend settings come from.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_src_app["src/app/<br/>32 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    style m_src_infrastructure stroke-width:3px
```

[[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds a visitor's analytics consent (`unknown` / `granted` / `denied`) and turns it into tracker behavior. A guest's answer is persisted in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` stores `rememberMe`. A signed-in account's own answer outranks the cookie. The answer drives Umami, Faro and the browsing events sent to Umami.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. The purpose and lifetime text of each row lives in translation keys (`browser-storage.rows.<id>.purpose` / `.lifetime`), so it can be edited at runtime.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-login) configuration from `GET /config` once per tab and holds it in a module-level Vue ref. It covers session handling (`session`), OAuth providers (`oauthProviders`), the human challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). Every reader shares a single request through `loadConfig`. Shop data is not part of it: `GET /shop` belongs to the `shop` module.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and forwards the payload to a callback. When contract validation is on, it also checks each payload against the AsyncAPI schema for its event. It is the SSE counterpart to `orvalMutator`'s response validation and uses the same `VITE_VALIDATE_RESPONSES` switch. It also reopens the connection after the browser gives up on it.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the language manifest and per-locale message overrides from the API. Bundled `src/locales/*.json` files are the defaults, and API overrides merge on top per key. Every function resolves to a safe default and never rejects, so the offline bundled files remain the floor the app renders from. It lives in the app rather than `@/i18n` because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on. With no source registered, nothing here asks the network.
- `src/infrastructure/query-client.ts` — Defines and exports the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what allows cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — The single reader for deployment values a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the app bundle loads. In dev, unit tests and `vite preview` there is no `config.js`, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that every screen is gated on. It does not prove a session itself. A module declares how a session is proven (token, cookie, refresh, idle, sign-out) as its `session` credential, and registers that credential here. With none registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for the formula that maps a page name to its router route name. The router, the footer, and pages that cross-link their siblings all read from here, so the mapping isn't duplicated.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module docs say is used for guest consent, instead of `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour is not repeated. State lives in `localStorage` as one JSON record, `{ savedAt, keys }`. It is treated as a remembered interface choice, so it needs no consent. The record is per browser, so a new device shows the tour again. See `docs/understand/tours.md`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

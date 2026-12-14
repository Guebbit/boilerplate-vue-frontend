---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-14T09:36:53.633711+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: things every feature module relies on but none owns. It covers backend and deployment configuration, the shared query client, the SSE wrapper, the session and consent stores, telemetry, the inventory of what the app stores in the browser, and small persisted preferences. Feature modules plug into it (for example, by registering a session credential) rather than the other way round.

## Key parts

- **Configuration**
  - `config.ts` loads the backend's public `GET /config` once per tab. It holds session handling, OAuth providers, antibot, operator and Terms version. Readers share one request via `loadConfig`.
  - `runtime-config.ts` is the single reader for values a container can override after build. It reads `window.__APP_CONFIG` from a generated `config.js`, and falls back to `import.meta.env.VITE_*` in dev, tests and `vite preview`.
- **Session and access**
  - `session.ts` is a Pinia store with a minimal view of who is signed in, plus two CASL abilities (tenant and platform) that screens are gated on. It does not decide what proves a session. A module registers that as its `session` credential, and with none registered the app is a guest everywhere.
- **Privacy and browser storage**
  - `analytics-consent.ts` stores consent (`unknown` / `granted` / `denied`) in a first-party cookie. It drives the consent banner and the tracker loading, and a signed-in account's answer overrides the cookie.
  - `browser-storage.ts` is the single inventory of every cookie and storage key the app leaves in the browser, including backend-set cookies. The code that sets or reads each item uses it for the name, and the privacy page `#cookies` renders it as a table. The purpose and lifetime text are translation keys.
  - `theme-preference.ts` keeps the explicit light/dark override in a cookie. `tour-seen.ts` records which guided tours were shown, as a JSON record in `localStorage`.
- **Observability** (`observability/`)
  - `config.ts` reads the env vars for Grafana Faro and Umami. An unset variable returns `undefined`, which is the opt-in switch.
  - `store.ts` (`useObservabilityStore`) wraps both SDKs behind one lazily initialized, consent-gated API. It never identifies the visitor.
- **Data and transport**
  - `query-client.ts` exports the one shared TanStack `QueryClient`, which allows cross-resource cache invalidation by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It parses each frame and validates it against the AsyncAPI schema when `VITE_VALIDATE_RESPONSES` is on. It also reopens the connection after the browser gives up on it.
- **Content**
  - `locale-overrides.ts` fetches the language manifest and per-locale overrides. It never rejects, so the bundled `src/locales/*.json` stay the fallback. With no module registered it makes no request.
  - `static-pages.ts` is the source of truth for the terms, privacy and legal pages, and for the mapping from page name to router route name.

## How it connects

- The dependency graph links this module to `src/app/`, `src/infrastructure/utils/`, `src/modules/notes/` and `scripts/lighthouse/`. The evidence here doesn't describe the details of those links.
- The docs describe a plug-in direction: modules register things here. A module registers the `session` credential used by `session.ts`. The `locales` module registers the `@api` reads that `locale-overrides.ts` needs.
- The router, footer and prose pages read from `static-pages.ts`. `src/ui/vuetify/index.ts` and `AppNavigation.vue` read and write the theme preference.
- Several files depend on each other. The observability store is consent-gated, and `analytics-consent.ts` decides whether the trackers load. `analytics-consent.ts`, `theme-preference.ts` and `session.ts` all use `@guebbit/js-toolkit` cookie helpers or the same cookie approach.

## Where to start

- `session.ts`: the gating store the whole app depends on, and the place where modules plug in their credentials.
- `browser-storage.ts`: a short inventory of everything the app stores in the browser. It shows the privacy-related files (consent, theme, tours) at a glance.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_infrastructure --- m_scripts_lighthouse
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_notes
    style m_src_infrastructure stroke-width:3px
```

[[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_notes|src/modules/notes/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) in a Pinia store, persisted in a first-party cookie via `@guebbit/js-toolkit`'s `getCookie`/`setCookie` (the same approach `session.ts` uses for `rememberMe`). The answer drives the consent banner and decides whether the Umami and Faro trackers load. While signed in, the account's own answer overrides the guest cookie.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser (including cookies set by the backend). Each item is one row, written once, and used both by the code that sets or reads the item (for its name) and by the privacy page (`#cookies`), which renders it as a table. Purpose and lifetime text are translation keys under `browser-storage.rows.<id>`, not strings in this file.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-login) configuration from `GET /config` once per tab and holds it in a module-level Vue ref. It covers session handling (`session`), OAuth providers (`oauthProviders`), the human challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). Every reader shares a single request through `loadConfig`. Shop data is not part of it: `GET /shop` belongs to the `shop` module.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and forwards the payload to a callback. When contract validation is on, it also checks each payload against the AsyncAPI schema for its event. It is the SSE counterpart to `orvalMutator`'s response validation and uses the same `VITE_VALIDATE_RESPONSES` switch. It also reopens the connection after the browser gives up on it.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's dictionaries: the language manifest and per-locale overrides edited via the API. Every function resolves to a safe default and never rejects, so the offline-bundled `src/locales/*.json` files remain the floor the app renders from. It lives in the app rather than `@/i18n` (the extractable tier) because it depends on contract-specific `@api` reads that the `locales` module registers. With no module registered, nothing here makes a network request.
- `src/infrastructure/observability/config.ts` — Pure env-var readers for the two telemetry back-ends, Grafana Faro and Umami analytics. Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch the consumer checks, so a build with neither back-end configured ships the code but calls nothing.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that wraps two independently, lazily initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser only talks to Grafana Alloy's Faro receiver. Using one store avoids init-order problems and lets non-component code (stores, router) call it from inside a function. Both SDKs are consent-gated and neither is told who the visitor is (`setUser` and `identify` are never called).
- `src/infrastructure/query-client.ts` — Defines and exports the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what allows cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — The single reader for deployment values a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the app bundle loads. In dev, unit tests and `vite preview` there is no `config.js`, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for the formula that maps a page name to its router route name. The router, the footer, and pages that cross-link their siblings all read from here, so the mapping isn't duplicated.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module doc says `analytics-consent.ts` uses for consent. It avoids `localStorage` and adds no new dependency. The module doc says `src/ui/vuetify/index.ts` reads it once to choose the boot theme before first paint, and the `AppNavigation.vue` toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour is not repeated. State lives in `localStorage` as one JSON record, `{ savedAt, keys }`. It is treated as a remembered interface choice, so it needs no consent. The record is per browser, so a new device shows the tour again. See `docs/understand/tours.md`.

---
[[target-repo_INDEX|← target-repo index]]

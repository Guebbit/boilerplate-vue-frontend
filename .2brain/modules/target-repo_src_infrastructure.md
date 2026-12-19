---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-19T04:53:41.357756+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting runtime plumbing: how it reads configuration, talks to the backend's public endpoints, tracks the viewer's session, and stores consent and preferences in the browser. It also covers observability (Grafana Faro and Umami) and the shared data-fetching client. Feature modules build on it and don't re-implement these concerns.

## Key parts

- **Configuration**
  - `runtime-config.ts` is the single reader for deployment values a container can override. It reads `window.__APP_CONFIG` from a generated `config.js`. Where that file doesn't exist (dev, unit tests, `vite preview`), it falls back to `import.meta.env.VITE_*`.
  - `config.ts` loads the backend's public pre-login config from `GET /config` once per tab. It holds session, OAuth providers, antibot, operator and terms version in a module-level Vue ref. All readers share one request through `loadConfig`.
- **Session and access**
  - `session.ts` is a Pinia store holding a minimal projection of the signed-in viewer plus two CASL abilities (tenant and platform). It doesn't decide what proves a session. Modules register a `session` credential, and with none registered the app is a guest everywhere.
- **Consent, privacy and browser state**
  - `analytics-consent.ts` holds the `unknown` / `granted` / `denied` consent state. A guest's answer is stored in a first-party cookie, and a signed-in user's account answer takes precedence. It drives the consent banner, the trackers and browsing-event tracking.
  - `browser-storage.ts` is the single inventory of every cookie and storage key the app leaves in the browser, including backend-set cookies. The privacy page's `#cookies` table renders it, and the code that sets each item reads its name from here.
  - `theme-preference.ts` stores the explicit light/dark override in a cookie. The boot theme is chosen from it before first paint.
  - `tour-seen.ts` records which guided tours have been shown, as a JSON record in `localStorage`.
- **Observability** (`observability/`)
  - `config.ts` has pure env-var readers for Faro and Umami. Each returns `undefined` when its variable is unset, which makes the back-end opt-in.
  - `store.ts` is the `useObservabilityStore` Pinia store. It wraps both SDKs, which are lazily initialized and consent-gated, behind one API. Neither SDK is told who the visitor is.
- **Data and transport**
  - `query-client.ts` exports the one shared TanStack `QueryClient`. A single instance is what allows cross-resource cache invalidation, scoped by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It registers a listener per typed event, JSON-parses each frame and reopens the connection after the browser gives up on it. With `VITE_VALIDATE_RESPONSES` on, it validates payloads against the AsyncAPI schema.
  - `locale-overrides.ts` fetches the language manifest and per-locale message overrides from the API. These merge per key over the bundled `src/locales/*.json`. Its functions never reject, so the bundled files remain the offline floor.
- **Static content**
  - `static-pages.ts` is the source of truth for the terms, privacy and legal pages. It also holds the formula that maps a page name to its router route name, which the router, footer and sibling pages read.

## How it connects

The dependency graph links this module to `src/app/`, `src/modules/notes/`, `src/infrastructure/utils/` and `scripts/lighthouse/`. The files provided don't describe how each of those uses this module, so only what the file docs state is listed here:

- `session.ts` takes its credential from modules, which register a `session` credential, so feature modules plug into it instead of the reverse.
- `config.ts` leaves shop data (`GET /shop`) to the `shop` module.
- `locale-overrides.ts` sits here, not in `@/i18n`, because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on.
- The consent, theme and session code reuses `getCookie`/`setCookie` from `@guebbit/js-toolkit`.
- The router reads `static-pages.ts`, and the router and stores call `useObservabilityStore`.

## Where to start

- `session.ts`: the viewer and CASL abilities that every screen is gated on.
- `browser-storage.ts` together with `analytics-consent.ts`: these show what the app stores in the browser and how consent controls tracking.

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
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) and decides what it controls. A guest's answer is persisted in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` stores `rememberMe`. The answer drives the consent banner, the Umami and Faro trackers, and browsing-event tracking. When a user is signed in, their account's answer takes precedence over the guest cookie.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. The purpose and lifetime text of each row lives in translation keys (`browser-storage.rows.<id>.purpose` / `.lifetime`), so it can be edited at runtime.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-login) configuration from `GET /config` once per tab and holds it in a module-level Vue ref. It covers session handling (`session`), OAuth providers (`oauthProviders`), the human challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). Every reader shares a single request through `loadConfig`. Shop data is not part of it: `GET /shop` belongs to the `shop` module.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser `EventSource`. It opens one SSE connection, registers a listener for each typed event name, JSON-parses each frame, and forwards the payload to a callback. When contract validation is on, it also checks each payload against the AsyncAPI schema for its event. It is the SSE counterpart to `orvalMutator`'s response validation and uses the same `VITE_VALIDATE_RESPONSES` switch. It also reopens the connection after the browser gives up on it.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the language manifest and per-locale message overrides from the API. Bundled `src/locales/*.json` files are the defaults, and API overrides merge on top per key. Every function resolves to a safe default and never rejects, so the offline bundled files remain the floor the app renders from. It lives in the app rather than `@/i18n` because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on. With no source registered, nothing here asks the network.
- `src/infrastructure/observability/config.ts` — Pure env-var readers for the two telemetry back-ends, Grafana Faro and Umami analytics. Each reader returns `undefined` when its required variable is unset. That is the single opt-in switch the consumer checks, so a build with neither back-end configured ships the code but calls nothing.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that wraps two independently, lazily initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser only talks to Grafana Alloy's Faro receiver. Using one store avoids init-order problems and lets non-component code (stores, router) call it from inside a function. Both SDKs are consent-gated and neither is told who the visitor is (`setUser` and `identify` are never called).
- `src/infrastructure/query-client.ts` — Defines and exports the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what allows cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — The single reader for deployment values a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the app bundle loads. In dev, unit tests and `vite preview` there is no `config.js`, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for the formula that maps a page name to its router route name. The router, the footer, and pages that cross-link their siblings all read from here, so the mapping isn't duplicated.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module docs say is used for guest consent, instead of `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour is not repeated. State lives in `localStorage` as one JSON record, `{ savedAt, keys }`. It is treated as a remembered interface choice, so it needs no consent. The record is per browser, so a new device shows the tour again. See `docs/understand/tours.md`.

---
[[target-repo_INDEX|← target-repo index]]

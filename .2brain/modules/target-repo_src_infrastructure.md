---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/
files: 13
updated: 2026-12-14T12:52:51.817142+00:00
---

# src/infrastructure/

## Purpose

`src/infrastructure/` holds the app's cross-cutting plumbing: shared state and services that the shell and feature modules rely on but that belong to no single feature. It covers session and consent state, public backend config, runtime deployment config, telemetry, the shared query client, the SSE client, locale overrides, and the small browser-persisted preferences. It also keeps a single inventory of everything the app stores in a visitor's browser.

## Key parts

- **Session and identity**
  - `session.ts` is a Pinia store with the minimal "who is signed in" projection and the two CASL abilities (tenant and platform). It defines the `SessionCredential` contract that a module implements to prove a session. With no credential registered, the app is a guest.
- **Configuration**
  - `config.ts` loads the backend's public pre-sign-in config once from `GET /config` and holds it in a module-level ref. It covers session mode, OAuth providers, antibot, operator and Terms version. It deliberately reads nothing owned by the removable shop module.
  - `runtime-config.ts` reads deployment values a container can override after the image is built, through `window.__APP_CONFIG` set by a generated `config.js`. It falls back to `import.meta.env.VITE_*` when no `config.js` exists.
- **Observability and consent**
  - `observability/config.ts` has pure env readers for Grafana Faro and Umami. An unset variable returns `undefined`, which is the opt-in switch.
  - `observability/store.ts` is the `useObservabilityStore` Pinia store. It puts both lazily initialized SDKs behind one API, gated on consent. Neither SDK is ever told who the visitor is.
  - `analytics-consent.ts` stores the `unknown` / `granted` / `denied` answer, persisted in a first-party cookie for guests. It drives the consent banner, Umami, Faro and the browsing events.
- **Data and transport**
  - `query-client.ts` is the single shared TanStack `QueryClient`. One shared instance enables cross-resource cache invalidation scoped by `resourceKey`.
  - `create-sse-client.ts` wraps `EventSource`. It parses frames as JSON and drops bad ones. With `VITE_VALIDATE_RESPONSES` on, it also validates payloads against the AsyncAPI schemas. It reopens the stream after the browser gives up on it.
  - `locale-overrides.ts` fetches the API's language manifest and per-locale message overrides, which are merged over the bundled `src/locales/*.json`. Every function resolves to a safe default and never rejects.
- **Browser-persisted state**
  - `browser-storage.ts` is the single inventory of every cookie and storage key, including backend-set cookies. The privacy page `#cookies` renders it as a table, and purpose and lifetime text live in translation keys under `browser-storage.rows.<id>`.
  - `theme-preference.ts` stores the explicit light/dark override in a cookie. The boot theme is chosen from it before first paint.
  - `tour-seen.ts` records which guided tours have been shown. It keeps a JSON record in `localStorage` that expires six months after its last change.
- **Content routing**
  - `static-pages.ts` defines the prose pages (terms, privacy, legal) and the rule that maps a page name to its router route name. The router, footer and sibling pages all read it.

## How it connects

- **`src/app/`**: the shell and boot code. Its dependency edge to this module is consistent with session, theme, config, consent and observability being consumed at the app level. Boot picks the theme from `theme-preference.ts`, and the router and footer use `static-pages.ts`.
- **`src/modules/locales/`**: `locale-overrides.ts` is the app-side fetch layer for runtime i18n overrides. It sits here rather than in `@/i18n` because it depends on the generated `@api` contract, which the extractable i18n tier must not import.
- **`src/infrastructure/utils/`**: a sub-directory of shared helpers. It is a dependency-graph neighbour of this module.
- **`docs/reference/`** and **`scripts/lighthouse/`**: these are linked in the dependency graph. The documented purposes show that `tour-seen.ts` points to `docs/understand/tours.md`. They show no further link.
- **External packages**: the cookie-backed stores (`analytics-consent.ts`, `theme-preference.ts`) use `getCookie`/`setCookie` from `@guebbit/js-toolkit`. `query-client.ts` serves the vue-toolkit `useStructure*Api` stores.

## Where to start

- `session.ts`: it shows the credential-contract pattern and the guest default that the rest of the app builds on.
- `browser-storage.ts`: it lists everything the app persists in the browser, so it works as a quick map of the state this module manages.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure["src/infrastructure/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_infrastructure --- m_docs_reference
    m_src_infrastructure --- m_scripts_lighthouse
    m_src_infrastructure --- m_src_app
    m_src_infrastructure --- m_src_infrastructure_utils
    m_src_infrastructure --- m_src_modules_locales
    style m_src_infrastructure stroke-width:3px
```

[[target-repo_docs_reference|docs/reference/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]]

## Files
- `src/infrastructure/analytics-consent.ts` — Holds the visitor's analytics-consent state (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same approach `session.ts` uses for `rememberMe`. The answer drives the consent banner, Umami, Faro and the browsing events sent to Umami. It applies only when Umami or Faro is configured.
- `src/infrastructure/browser-storage.ts` — Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. Purpose and lifetime text are not stored here. They are translation keys under `browser-storage.rows.<id>`, so they can be edited at runtime like any other text.
- `src/infrastructure/config.ts` — Loads the backend's public (pre-sign-in) configuration once from `GET /config` and holds it in a module-level Vue ref. The config covers the session mode (`session`), OAuth providers (`oauthProviders`), the antibot challenge (`antibot`), the site operator (`operator`) and the Terms version (`termsVersion`). It replaces three separate calls with one shared request. It deliberately reads nothing owned by the removable shop module, because `GET /shop` is that module's own call.
- `src/infrastructure/create-sse-client.ts` — A thin wrapper around the browser's `EventSource`. It opens one SSE connection, registers a listener per typed event name, JSON-parses each frame, and drops frames that fail to parse. With contract validation on, it also drops frames that don't match the AsyncAPI payload schema declared for their event. It is the SSE counterpart of `orvalMutator`'s response validation and sits behind the same `VITE_VALIDATE_RESPONSES` flag. It also reopens the stream after the browser gives up on it.
- `src/infrastructure/locale-overrides.ts` — Fetch layer for the runtime half of the app's i18n dictionaries: the API's language manifest and per-locale message overrides. Bundled `src/locales/*.json` files are the offline default; the API stores edited overrides that are merged on top per key. Every function resolves to a safe default and never rejects, so a slow, old or absent API can't block rendering or a locale switch. It lives in the app rather than `@/i18n` because it depends on the app's own generated `@api` contract, which the extractable i18n tier must not import.
- `src/infrastructure/observability/config.ts` — Pure environment-variable readers for the two telemetry back-ends, Grafana Faro and Umami. Each reader returns `undefined` when its required variable is unset, which serves as the single opt-in switch. A build with neither back-end configured ships the code but makes no telemetry calls.
- `src/infrastructure/observability/store.ts` — A Pinia store (`useObservabilityStore`) that puts two independent, lazily-initialized telemetry SDKs behind one API: Grafana Faro (errors, tracing, web-vitals) and Umami (product analytics). The browser talks only to Grafana Alloy's Faro receiver, which fans out to Loki, Tempo and Prometheus. A single store avoids init-order problems and can be called from components as well as non-setup contexts (stores, router), provided the call is inside a function. Both SDKs are consent-gated, and neither is ever told who the visitor is (`setUser` and `identify` are never called).
- `src/infrastructure/query-client.ts` — Defines the single shared TanStack `QueryClient` used by every `useStructureRestApi` / `useStructureSearchApi` / `useStructureCrudApi` store in the app. vue-toolkit 5 keeps no private client, so one shared instance is what enables cross-resource cache invalidation (scoped by `resourceKey`).
- `src/infrastructure/runtime-config.ts` — Single place to read deployment values that a container can override after the image is built. A generated `config.js` (produced by `docker/docker-entrypoint.d/` at container start, served per `docker/nginx.conf`) sets `window.__APP_CONFIG` before the bundle loads. In dev, unit tests and `vite preview` no `config.js` exists, so each read falls back to its own `import.meta.env.VITE_*` default.
- `src/infrastructure/session.ts` — Pinia store holding the minimal "who is signed in" projection for the app shell, plus the two CASL abilities (tenant and platform) that screens are gated on. It also defines the `SessionCredential` contract that a module implements to prove a session. How a session is proven (token, cookie, refresh, idle, sign-out) lives in that module, not here. With no credential registered, the app is a guest everywhere.
- `src/infrastructure/static-pages.ts` — Single source of truth for the site's prose pages (terms, privacy, legal) and for the rule that turns a page name into its router route name. The router, the footer, and pages that cross-link their siblings all read from here so the mapping is defined in one place.
- `src/infrastructure/theme-preference.ts` — Persists the visitor's explicit light/dark theme override in a first-party cookie, using `getCookie`/`setCookie` from `@guebbit/js-toolkit`. It uses a cookie rather than `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the navigation toggle writes it back.
- `src/infrastructure/tour-seen.ts` — Remembers which guided tours this browser has already shown, so a tour isn't repeated. State lives in `localStorage` as a single JSON record `{ savedAt, keys }`. It is treated as a remembered interface choice, so no consent is needed. The record is per browser (a new device sees the tour again) and expires six months after its last change. See `docs/understand/tours.md`.

---
[[target-repo_INDEX|← target-repo index]]

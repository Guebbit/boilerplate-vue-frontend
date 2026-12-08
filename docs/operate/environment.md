---
type: task
audience: [operator]
---

# Environment Variables

Source of truth: [`.env-example`](https://github.com/Guebbit/boilerplate-vue-frontend/blob/main/.env-example).
Copy it to `.env` before the first run — see [Getting Started](../build/run-locally.md).

## The one rule that explains most surprises

A value reaches the browser by one of two routes. Which one it takes decides whether a container
can change it.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 50}}}%%
flowchart LR
    ENV[".env<br/>VITE_API_URL=..."] --> VITE["vite build<br/>/ vite dev"]
    VITE --> BUNDLE["bundle.js<br/>the default, baked in as a literal"]
    CONTAINER["Container env var<br/>set when it starts"] --> ENTRY["entrypoint script<br/>writes config.js"]
    ENTRY --> CONFIG["config.js<br/>window.__APP_CONFIG"]
    CONFIG --> READ{"runtimeValue(name)<br/>set?"}
    BUNDLE --> READ
    READ --> BROWSER["Browser"]

    classDef src fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef build fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef out fill:#dbeafe,stroke:#2563eb,color:#111827;
    class ENV,CONTAINER src;
    class VITE,ENTRY build;
    class BUNDLE,CONFIG,READ,BROWSER out;
```

**`import.meta.env.VITE_*` is replaced with a string literal at build time.** That is the default,
and the only route for a handful of values (see [What stays build-time](#what-stays-build-time)).
Everything on the whitelist below can also be overridden when a container **starts**, so one image
serves every environment: a config change is a restart, not a rebuild.

The second half of the same rule: **the browser resolves these URLs, not the container.** So
`VITE_API_URL` must always be a host address (`http://localhost:3000`), never a compose service
name like `http://app:3000`, even when both stacks run in containers.

## Runtime configuration (`config.js`)

How a running container changes a value, with no rebuild:

1. At start, `docker/docker-entrypoint.d/40-generate-runtime-config.sh` reads the container's own
   environment and writes `/config.js`: `window.__APP_CONFIG = { "API_URL": "...", ... }`.
   A variable that is unset or blank is left out of the file. Every generator under
   `docker/docker-entrypoint.d/` writes under `NGINX_HTML_ROOT` (default `/usr/share/nginx/html`;
   the image sets it to `/tmp/runtime/html`, because the container runs as uid 101 on a read-only
   root filesystem and `/tmp` is its tmpfs), which is how the [Lighthouse](../build/lighthouse.md) audit
   build runs the very same scripts into its own folder. `NGINX_CONF_DIR` moves the robots `map` the
   same way, to `/tmp/runtime/conf`, and `nginx.conf` includes it from there.
2. `index.html` loads `config.js` (anchored to the base with `%BASE_URL%`, so a deep link finds it) **before** the app bundle. nginx serves it with
   `Cache-Control: no-store`, so a restart shows up on the next page load.
3. Each read goes through `runtimeValue(name)` (`src/infrastructure/runtime-config.ts`):
   the `config.js` value, trimmed, or `undefined` when unset or blank. The call site then falls
   back to its own default: `runtimeValue('API_URL') || import.meta.env.VITE_API_URL`.
4. In dev, in unit tests and under `vite preview` there is no `config.js` (the request falls back
   to `index.html`, which logs one console error and is otherwise harmless), so every read lands on its `import.meta.env` default. The same code path runs
   everywhere; there is no central config object.

```sh
docker run -e VITE_API_URL=https://api.example.com -p 8080:8080 boilerplate-frontend:production
```

**Never put a secret here.** Every value ships to every browser, with or without `config.js`.

### The whitelist

Only the keys of `RuntimeConfig` are written, and only these. Adding one means a key in that
interface, a `config_entry` line in the entrypoint script, and the call site's `runtimeValue()`.

Each key is its container variable without the prefix: `API_URL` is `VITE_API_URL`, `FARO_URL` is
`VITE_FARO_URL`. The keys are the fields of `RuntimeConfig` (`src/infrastructure/runtime-config.ts`); the
ones the container writes are the `config_entry` lines of
`docker/docker-entrypoint.d/40-generate-runtime-config.sh`.

The container variable keeps its `VITE_` name, so the same `.env` line works for a dev server and
for `docker run -e`.

### What stays build-time

| Value                                               | Why a container cannot change it                                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `VITE_APP_BASE_URL`                                 | Vite bakes it into every emitted asset URL; it is a build arg of `docker/Dockerfile.production`                |
| `MODE`, `DEV`                                       | Vite decides them while bundling, and dead code is removed on them                                             |
| `VITE_VALIDATE_REQUESTS`, `VITE_VALIDATE_RESPONSES` | Not on the whitelist: read from `import.meta.env` only                                                         |
| `VITE_TEST_CARDS`                                   | Decides at build time whether the test-card picker is in the bundle at all                                     |
| `VITE_I18N_PSEUDO`                                  | Decides at build time whether the pseudo-locale `en-XA` is in the bundle at all                                |
| `VITE_CONTRACT_THROW`                               | Decides at build time whether a production build rejects a contract mismatch; read from `import.meta.env` only |
| `VITE_APP_PORT`                                     | The dev server's port, read in `vite.config.ts`; a production container serves on 8080                         |

`VITE_SECURITY_*` is a third case: `docker/docker-entrypoint.d/41-generate-security-txt.sh` reads
them from the container at start, but it writes a file for nginx, not `config.js`
(see [`security.txt`](#security-txt)). `VITE_ROBOTS_INDEX` is a fourth, the same way, and `VITE_SITEMAP_URL` is read
with it (see [Robots and indexing](#robots-and-indexing)).

## Application

| Variable               | Purpose                                                                                                                                                                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_APP_NAME`        | The product name shown after every page title in the browser tab (`<page> — <name>`) and alone on a route with none. The one variable to change first when rebranding                                                                                                                                                          |
| `VITE_APP_LOGO`        | The app bar's logo: a path under the base (a file in `public/images/`) or an absolute URL. Unset uses the bundled logo. The other half of rebranding, beside `VITE_APP_NAME`                                                                                                                                                   |
| `VITE_APP_BASE_URL`    | Sub-path the app is served from, e.g. `/app/`. Passed to `createWebHistory`; leave unset when serving from the domain root. A production container still serves from `/` unchanged — a reverse proxy in front maps the public sub-path back to it, see [Docker and Podman](../build/docker-and-podman.md#sub-path-deployments) |
| `VITE_APP_PORT`        | Dev-server port. Read in `vite.config.ts` via `loadEnv`, so the server and the compose publish always agree                                                                                                                                                                                                                    |
| `VITE_APP_EMPTY_VALUE` | Placeholder for empty/unavailable display values (default `—`)                                                                                                                                                                                                                                                                 |

### Branding {#branding}

`VITE_APP_NAME` and `VITE_APP_LOGO` cover the tab title and the app bar. The rest is files, and
still says "Guebbit" until you change it:

- `public/favicon/site.webmanifest`: `name` and `short_name`.
- `public/favicon/`: the icon set (`index.html` links it); `public/images/guebbit-logo-colored.png`: the default logo.
- `public/favicon/browserconfig.xml` and the `mask-icon` colour in `index.html`.

## Locales

| Variable                   | Purpose                                                                                                                                                                                                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_APP_DEFAULT_LOCALE`  | Initial locale (e.g. `en`)                                                                                                                                                                                                                    |
| `VITE_LOCALE_APP`          | This frontend's translation app — whose dictionary `GET /locales/{locale}/messages` builds for it. Must be one of the ids `GET /locales/apps` lists; unset means the demo pair's `demo-fe`. See [Internationalisation](../understand/i18n.md) |
| `VITE_APP_FALLBACK_LOCALE` | Locale used when a key is missing from the active one — `vue-i18n` `fallbackLocale` (default `en`). Must name a locale this build BUNDLES, or the fallback cannot answer offline                                                              |

Which languages the app offers is not configured here. `src/locales/*.json` is the offline floor, discovered by a glob at build time, and `GET /locales` adds whatever the API offers at boot — including languages translated in its database that this build ships no file for. See [Layers → files are defaults, the database overrides them](../understand/i18n.md#files-are-defaults-the-database-overrides-them).

## API and realtime

| Variable                       | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`                 | Backend API base URL                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `VITE_API_SSE`                 | SSE URL for the realtime observability stream                                                                                                                                                                                                                                                                                                                                                                                            |
| `VITE_AXIOS_TIMEOUT`           | Axios timeout in ms                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `VITE_MAX_UPLOAD_BYTES`        | Client-side upload ceiling. A UX affordance only — the server re-checks                                                                                                                                                                                                                                                                                                                                                                  |
| `VITE_CART_STOCK_POLL_SECONDS` | Seconds between re-reads of `GET /cart` while the cart page is open, to refresh each line's stock answer. Unset, `0` or anything that is not a positive whole number means no polling at all. Signed-in only, paused while the tab is hidden. See [Cart](../modules/cart-guest.md#the-stock-poll)                                                                                                                                        |
| `VITE_TEST_CARDS`              | `true` bundles the fake payment provider's test-card picker (`TestCardPicker.vue`) into a production build; only `build:e2e` sets it. A dev server has the picker regardless, and any other production build leaves it out — the dead branch is folded away, so no `pm_card_*` reference ships                                                                                                                                           |
| `VITE_I18N_PSEUDO`             | `true` registers the pseudo-locale `en-XA` (accented, bracketed English) in a production build; only `build:e2e` sets it, for the design capture. A dev server has it regardless, and it is never offered as a language                                                                                                                                                                                                                  |
| `VITE_CONTRACT_THROW`          | `true` makes a production build **reject** a contract mismatch (response, request body, SSE frame) instead of reporting it: no stripping, a `[contract]` line on `console.error`, a rejected call. Only `build:e2e` sets it, because the e2e bundle is a production build and would otherwise ignore drift. Setting it on a deployed build does exactly what report-only mode exists to avoid: one added backend field becomes an outage |
| `VITE_VALIDATE_REQUESTS`       | Validate every outgoing JSON body against its generated request schema, before it is sent. Same three states as the response flag. Dev, unit and e2e **throw**, naming the field and the rule; production **reports to Faro (once the visitor consented to it) and sends anyway** — the backend answers a real 422. A multipart body is not checked                                                                                      |
| `VITE_VALIDATE_RESPONSES`      | Validate every REST response and SSE frame against its generated contract schema. Unset means ON everywhere but the unit tests, which default to off. In production the validation is **report-only** unless `VITE_CONTRACT_THROW` is set: unknown keys are stripped, and a mismatch reports to Faro (once the visitor consented to it) without rejecting the call. This flag alone never makes production block                         |

The backend must also list this frontend's origin in its `NODE_CORS_ORIGIN`, or the browser refuses
every call before the API sees it.

Deploy order for a contract change: the backend adds a field additively (never removes or
retypes one without a version bump this pair doesn't have yet), ships first, and the frontend
redeploys whenever it likes after that — production's report-only validation above is exactly
what makes that gap safe to leave open for a while, rather than a race the two deploys have to win
together.

## Logging

| Variable              | Purpose                                                                                                                             |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_APP_LOG_LEVEL`  | `error` \| `warn` \| `info` \| `debug`. Same ladder as the API's `NODE_LOG_LEVEL`; defaults to `debug` in dev, `warn` in production |
| `VITE_APP_LOG_SCOPES` | Areas that emit `debug`/`info`: comma-separated, or `*`. Empty means none. Known areas: `router`, `http`, `observability`           |

## Telemetry

Every value here is optional, and an empty one disables the integration rather than pointing it at
nothing. See [Observability](./observability.md).

| Variable                     | Purpose                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_FARO_URL`              | Grafana Faro receiver URL — Alloy `/collect` (empty = off)                                                                                  |
| `VITE_FARO_APP_NAME`         | App name reported to Faro (default `frontend`)                                                                                              |
| `VITE_FARO_APP_VERSION`      | App version reported to Faro (default: `package.json`'s version; leave unset)                                                               |
| `VITE_FARO_ENVIRONMENT`      | Faro environment tag (defaults to Vite `MODE`)                                                                                              |
| `VITE_UMAMI_WEBSITE_ID`      | [Umami](./umami.md) website id (empty = off)                                                                                                |
| `VITE_UMAMI_SRC`             | Umami tracker script URL                                                                                                                    |
| `VITE_UMAMI_REQUIRE_CONSENT` | `true` (default) loads Umami only after the visitor accepts the banner; `false` loads it for a visitor never asked (a no still silences it) |
| `VITE_TOURS_ENABLED`         | `true` (default) lets [guided tours](../understand/tours.md) open; `false` turns them off                                                   |
| `VITE_ZAMMAD_URL`            | The helpdesk's public URL; staff see a "Helpdesk" menu link only when set (see [tasks](../modules/tasks.md#the-helpdesk-link))              |

In production the receiver is the backend's opt-in `faro` profile: set `VITE_FARO_URL` on the
container (it reaches the app as the runtime `FARO_URL`) to its `/collect` URL after
[turning it on](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/operate/first-deploy-monitoring.md#browser-telemetry).

## `security.txt`

The production container writes `/.well-known/security.txt` (RFC 9116) at start, from
`VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and the optional `VITE_SECURITY_POLICY_URL`.
Both of the first two must be set; otherwise nothing is written and nginx answers 404. `Expires`
is a renewal duty: set a date and renew it before it passes. The backend serves its own copy;
see its "Reporting a vulnerability" section.

## Robots and indexing

The production container decides at start whether the site may appear in search, from
`VITE_ROBOTS_INDEX` (default `false`), through `docker/docker-entrypoint.d/42-generate-robots.sh`.

| `VITE_ROBOTS_INDEX` | `X-Robots-Tag` on every response | `/robots.txt`                                               |
| ------------------- | -------------------------------- | ----------------------------------------------------------- |
| unset or `false`    | `noindex, nofollow`              | `User-agent: *` / `Allow: /`                                |
| `true`              | none                             | the same, plus `Sitemap: <VITE_SITEMAP_URL>` when it is set |

- **Off allows crawling on purpose.** `Disallow: /` would stop a crawler from reading the
  `noindex`, and a URL it cannot fetch can still be listed from links elsewhere. A `noindex` the
  crawler can read is the documented way to keep a whole site out of Google.
- **A sitemap exists only where the backend has one.** Only a backend with its `sitemap` module
  (the shop tier) serves one; set `VITE_SITEMAP_URL` there. A `Sitemap:` line may name another
  host (sitemaps.org, "cross submits").
- **Private pages carry `noindex` in the page**, not in robots.txt: the router adds
  `<meta name="robots" content="noindex">` to every route with a `meta.access` and to the error
  page, and removes it on a public route. The route table is the one list.
- **Not a secret.** robots.txt is public and advisory; it hides nothing.

The header is one nginx `map` the script writes into nginx's include folder at every start; `nginx.conf` adds
`add_header X-Robots-Tag $robots_tag always;` to the server and to every `location` (the file's own
repeat rule for `add_header`). nginx omits a header whose value is empty, which is the "on" case.

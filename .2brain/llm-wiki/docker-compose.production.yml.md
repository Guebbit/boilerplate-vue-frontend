---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: a72e6bc041a578c9a7617b9731786b66df86eb1d6ef8a28cd5ec6ecb8d6e2aa8
generated_at: 2026-12-19T04:19:05.420273+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Docker Compose stack for the frontend. It builds the static bundle and serves it with nginx, in contrast to `docker-compose.yml`, which is the development stack (bind-mounted working tree, Vite dev server). The image is built once and configured at container start. Run it with `docker compose -f docker-compose.production.yml up -d --build`.

## Key elements
- **`frontend` service**: the only service. It builds from `docker/Dockerfile.production` with the repo root as context.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only build-time value, because Vite bakes it into asset URLs.
- **`environment:` block**: all other `VITE_*` settings are passed at runtime. The container's entrypoint scripts write them into `/config.js` on every start, so changing one needs `up -d` and no rebuild.
  - Required: `VITE_API_URL`. It uses the `:?` form, so start-up fails if it is unset.
  - Defaults:
    - `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE`: `en`
    - `VITE_APP_LOG_LEVEL`: `warn`
    - `VITE_AXIOS_TIMEOUT`: `30000`
    - `VITE_MAX_UPLOAD_BYTES`: `5242880`
  - Optional telemetry and features (empty means disabled): `VITE_API_SSE`, `VITE_FARO_*`, `VITE_UMAMI_*`, `VITE_TOURS_ENABLED`.
  - Optional publishing: `VITE_SECURITY_*` publishes `/.well-known/security.txt`, but only when both CONTACT and EXPIRES are set. `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing, which is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening**:
  - `read_only: true`
  - `cap_drop: [ALL]`
  - `no-new-privileges:true`
  - A 16 MB `/tmp` tmpfs mounted `noexec,nosuid`. It holds nginx's pid and temp files and `/tmp/runtime`, where the entrypoint writes `config.js`.
  - The image runs as uid 101 (`nginx-unprivileged`).
- **`ports`**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`, bound to loopback only.
- **`restart: unless-stopped`**

## Relationships
- **`docker-compose.yml`**: the development counterpart. The two are alternative stacks, and this file does not extend or include it.
- **`README.md`**: neighbor in the graph. This file does not reference it directly.
- **`index.html`**: neighbor in the graph. This file does not reference it. The build serves it as part of the static bundle.
- **The API**: not part of this stack. The frontend reaches it only through `VITE_API_URL` and the API's published OpenAPI contract.

## Notes
- Variables come from a `.env` file beside this one, which compose reads automatically, or from the shell.
- TLS must terminate in a reverse proxy in front of this container. The API sets authentication cookies, and these must not cross a plain-HTTP hop. The container listens on 8080 because uid 101 can't bind ports below 1024.
- The API is deliberately not declared as a service. The two repositories deploy independently, and declaring it here would hide version skew. To rehearse a full deployment locally, start the API's own `docker-compose.production.yml` first, then build this stack with `VITE_API_URL=http://localhost:3000`.

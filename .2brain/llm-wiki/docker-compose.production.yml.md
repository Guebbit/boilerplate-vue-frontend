---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: 5e290d933c44420254e4e0ba917c9cffbb9e3e01bb437ac86c383e2f5ae3ad1c
generated_at: 2026-12-15T05:12:21.196381+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Compose stack for the frontend. It builds the static bundle with `docker/Dockerfile.production` and serves it with nginx. It is the counterpart to the development `docker-compose.yml`, which bind-mounts the working tree and runs the Vite dev server. Usage: `docker compose -f docker-compose.production.yml up -d --build`.

## Key elements
- **Single `frontend` service.** The API is deliberately not a service here. The two repositories deploy independently, and declaring the API here would hide version skew between them.
- **Build arg `VITE_APP_BASE_URL`** (default `/`). This is the only build-time value, because Vite bakes it into asset URLs.
- **Runtime `environment:` values.** `docker/docker-entrypoint.d/` writes them out at every container start, so changing one needs `up -d`, not a rebuild. They are all interpolated from a sibling `.env` file or the shell.
  - `VITE_API_URL` is **required**. The `:?` form fails startup if it is unset.
  - Locale and behavior: `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` (default `en`), `VITE_APP_LOG_LEVEL` (default `warn`), `VITE_AXIOS_TIMEOUT` (30000), `VITE_MAX_UPLOAD_BYTES` (5242880), `VITE_API_SSE`, `VITE_TOURS_ENABLED`.
  - Telemetry, all optional (unset disables the integration): `VITE_FARO_*` and `VITE_UMAMI_*`. `VITE_FARO_APP_NAME` defaults to `frontend` and `VITE_FARO_ENVIRONMENT` to `production`.
  - `VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and `VITE_SECURITY_POLICY_URL` configure the published security contact information. It is published only when both CONTACT and EXPIRES are set.
  - `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing. Indexing is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening.** The settings follow the CIS Docker Benchmark.
  - `read_only: true`
  - `cap_drop: [ALL]`
  - `no-new-privileges:true`
  - A `/tmp` tmpfs (16m, `noexec,nosuid`), which holds nginx's pid and temp files and `/tmp/runtime`, where the runtime config is written.
  - The image runs as uid 101 (`nginx-unprivileged`).
- **Port mapping.** `127.0.0.1:${FRONTEND_PORT:-8080}:8080`. It binds loopback only, and the container side is 8080 because uid 101 can't bind ports below 1024.
- **`restart: unless-stopped`.**

## Relationships
- **docker-compose.yml**: the development stack. This file replaces it for production, so the two serve different purposes (Vite dev server vs. nginx).
- **SECURITY.md**: the `VITE_SECURITY_*` variables relate to the security-contact and disclosure information this file publishes.
- **README.md**: documents the project. The compose file does not reference it directly.
- **index.html**: the app entry served by nginx. The runtime config supplies values to the app. The compose file does not say how `index.html` loads it.

## Notes
- TLS is not handled here. The API sets authentication cookies, so put a TLS-terminating reverse proxy in front of the loopback port.
- To rehearse a full deployment locally, start the API's own `docker-compose.production.yml` first. Then build this stack with `VITE_API_URL=http://localhost:3000`.
- The `.env` file must sit beside this file for Compose to interpolate it automatically.

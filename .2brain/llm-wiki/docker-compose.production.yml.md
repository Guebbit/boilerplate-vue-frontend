---
source: docker-compose.production.yml
generated_at: 2026-12-19T05:56:30.719744+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Docker Compose stack for the frontend. It builds the static bundle and serves it with nginx, in contrast to `docker-compose.yml`, which is the development stack (bind-mounted working tree and the Vite dev server). Run it with `docker compose -f docker-compose.production.yml up -d --build`.

## Key elements
- **`frontend` service**: the only service. It builds from a production Dockerfile with the repo root as context.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only value baked into the image at build time, because Vite writes it into asset URLs.
- **`environment:` block**: all other `VITE_*` settings. They are interpolated from `.env` or the shell, and the image's entrypoint scripts write them into `/config.js` at each container start. Changing one needs `up -d`, not a rebuild.
  - `VITE_API_URL` is required (`${VITE_API_URL:?set VITE_API_URL}`).
  - Other settings are optional with defaults: locales (`en`), log level (`warn`), axios timeout (30000), max upload bytes (5242880), and `VITE_API_SSE`.
  - Optional telemetry (Faro, Umami) and tours settings are disabled when unset.
  - `VITE_SECURITY_*` settings publish `/.well-known/security.txt`, and only when both CONTACT and EXPIRES are set.
  - `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing. Indexing is off unless the value is `true`.
- **Hardening**: `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, and a `/tmp` tmpfs (16m, `noexec,nosuid`). The tmpfs holds nginx's pid and temp files and `/tmp/runtime`, where the entrypoint writes `config.js`.
- **`restart: unless-stopped`**.
- **Port mapping**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`.

## Relationships
- `docker-compose.yml`: the development counterpart. The two are meant for different purposes, and this file does not extend it.
- `README.md`, `index.html`, and the `github/` files (`workflows/ci.yml`, `workflows/release.yml`, `workflows/image-scan.yml`, `dependabot.yml`) are graph neighbors. This file's content doesn't show how they use it.
- The API is deliberately not a service here. The link to the API is `VITE_API_URL` plus the API's published OpenAPI contract. To rehearse a deployment locally, start the API's own `docker-compose.production.yml` first, then build this with `VITE_API_URL=http://localhost:3000`.

## Notes
- The port is bound to loopback only. Put a TLS-terminating reverse proxy in front, because the API sets authentication cookies that must not cross plain HTTP.
- The container port is 8080 because the image runs as uid 101 (`nginx-unprivileged`), which can't bind ports below 1024.
- Anything that must be writable at runtime has to live under the tmpfs, since the root filesystem is read-only.
- The `:?` form on `VITE_API_URL` makes the container's start-up fail when it is unset. This avoids shipping an app pointed at the wrong API.

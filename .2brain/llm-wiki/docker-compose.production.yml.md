---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: b7e502da5ce577f419e0f68a06e590210dfecf7b15f32388c6248576e5a08905
generated_at: 2026-12-24T23:22:51.763093+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Compose stack for the frontend. Unlike `docker-compose.yml` (the development stack, which bind-mounts the working tree and runs the Vite dev server), this file builds the static bundle and serves it with nginx. It produces one image that is configured at container start rather than at build time.

## Key elements
- **`frontend` service**: the only service. It builds from `docker/Dockerfile.production` with the repo root as context.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only value baked into the build, because Vite writes it into every asset URL.
- **`environment:` block**: all other `VITE_*` settings, each interpolated from `.env` or the shell with a default. Per the file's comments, `docker/docker-entrypoint.d/` writes them into `/config.js` at every container start. Changing one needs `up -d`, not a rebuild.
  - `VITE_API_URL` is required. It uses the `:?` form, so a missing value fails start-up.
  - Runtime and locale settings: `VITE_API_SSE`, `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` (default `en`), `VITE_APP_LOG_LEVEL` (default `warn`), `VITE_AXIOS_TIMEOUT` (default 30000), `VITE_MAX_UPLOAD_BYTES` (default 5242880).
  - Optional telemetry and features: Faro (`VITE_FARO_*`), Umami (`VITE_UMAMI_*`), and `VITE_TOURS_ENABLED`. An unset value disables the integration.
  - `VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and `VITE_SECURITY_POLICY_URL` control `/.well-known/security.txt`. It is published only when both CONTACT and EXPIRES are set.
  - `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing. Indexing is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening**:
  - `read_only: true`.
  - `cap_drop: [ALL]`.
  - `no-new-privileges:true`.
  - A `/tmp` tmpfs (`mode=1777`, 16m, `noexec,nosuid`) holds nginx's pid and temp files and `/tmp/runtime`, where the entrypoint writes `config.js`.
  - The image runs as uid 101 (`nginx-unprivileged`).
- **`ports`**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`. It is loopback only, and the container side is 8080 because uid 101 can't bind ports below 1024.
- **`restart: unless-stopped`**.

## Relationships
- **`docker-compose.yml`**: the development counterpart. The two are alternative stacks, and this one is selected with `-f docker-compose.production.yml`.
- The API is deliberately not a service here. The frontend connects to it only through `VITE_API_URL` and the API's OpenAPI contract. For a local rehearsal, start the API's own `docker-compose.production.yml` first, then run this stack with `VITE_API_URL=http://localhost:3000`.
- The other graph neighbors (`INSTALL.md`, `README.md`, `github/workflows/ci.yml`, `image-scan.yml`, `release.yml`, `index.html`) are not referenced in this file's content.

## Notes
- Run it with `docker compose -f docker-compose.production.yml up -d --build`. Put the variables in a `.env` file beside it, or export them in the shell.
- The port binds to loopback only. The file's comments say to terminate TLS in a reverse proxy in front, because the API sets authentication cookies that must not cross a plain-HTTP hop.
- The `/tmp` tmpfs is the only writable area. Anything else that needs to write at runtime will fail under `read_only`.

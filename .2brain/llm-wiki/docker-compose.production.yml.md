---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: a72e6bc041a578c9a7617b9731786b66df86eb1d6ef8a28cd5ec6ecb8d6e2aa8
generated_at: 2026-12-29T05:46:29.984846+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Compose stack for the frontend. It builds the static Vite bundle and serves it with nginx, as opposed to `docker-compose.yml`, which is the development stack (bind-mounted working tree, Vite dev server). It defines a single `frontend` service and deliberately leaves the API out.

## Key elements
- **`frontend` service**: builds from `.` using `docker/Dockerfile.production`. Restart policy is `unless-stopped`.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only value baked in at build time, because Vite writes it into asset URLs.
- **`environment:` block**: all other `VITE_*` settings are read at container start. `docker/docker-entrypoint.d/` writes them into `/config.js` on each start, so changing one needs `up -d`, not a rebuild.
  - `VITE_API_URL` is **required**. The `:?` form makes start-up fail if it is unset.
  - Defaults: `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE` are `en`, `VITE_APP_LOG_LEVEL` is `warn`, `VITE_AXIOS_TIMEOUT` is `30000`, and `VITE_MAX_UPLOAD_BYTES` is `5242880`.
  - Optional telemetry (Faro, Umami) and `VITE_TOURS_ENABLED`: an empty value disables the integration. `VITE_FARO_APP_NAME` defaults to `frontend` and `VITE_FARO_ENVIRONMENT` to `production`.
  - `security.txt` settings (`VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES`, `VITE_SECURITY_POLICY_URL`): `/.well-known/security.txt` is published only when both CONTACT and EXPIRES are set.
  - Search indexing (`VITE_ROBOTS_INDEX`, `VITE_SITEMAP_URL`): indexing is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening**: `read_only: true`, `cap_drop: [ALL]`, and `no-new-privileges:true`. The image runs as uid 101 (`nginx-unprivileged`).
- **`tmpfs: /tmp`**: 16 MB, mode 1777, `noexec,nosuid`. It is the only writable area, holding nginx pid and temp files and `/tmp/runtime`, where the entrypoint writes `config.js`.
- **Port mapping**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`. It binds to loopback only, and the container port is 8080 because uid 101 cannot bind ports below 1024.

## Relationships
- **`docker-compose.yml`**: the development counterpart. The two are alternative stacks, selected with `-f docker-compose.production.yml`.
- **`README.md`** and **`index.html`**: this file's content shows no direct interaction with either.
- References `docker/Dockerfile.production` and `docker/docker-entrypoint.d/`, which the header comment points to for the runtime-config explanation. It also references `docs/operate/environment.md` for search indexing.
- The API is intentionally not a service here. The link to it is `VITE_API_URL` plus the API's published OpenAPI contract.

## Notes
- Run it with `docker compose -f docker-compose.production.yml up -d --build`. Compose reads variables from a `.env` file beside it or from the shell.
- TLS must be terminated by a reverse proxy in front of the container. The API sets authentication cookies, which must not cross plain HTTP.
- For a local deployment rehearsal, start the API's own `docker-compose.production.yml` first. Then build this stack with `VITE_API_URL=http://localhost:3000`.

---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: 2c1847f83f170c0b74c589591a4ed38f4f7f13446d42be21e87bb6de37f0f940
generated_at: 2026-12-14T09:22:00.346106+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Compose stack for the frontend. Unlike the development `docker-compose.yml` (bind-mounted working tree, Vite dev server), this builds the static bundle and serves it with nginx. One image is built once and configured at container start through environment variables.

## Key elements
- **`frontend` service** – the only service. Built from context `.` using a production Dockerfile under `docker/`.
- **Build arg `VITE_APP_BASE_URL`** (default `/`) – the only value baked in at build time, since Vite embeds it in asset URLs.
- **Runtime `environment:`** – all other `VITE_*` values. The entrypoint scripts under `docker/` write them into `/config.js` at every container start, so changing them needs `up -d`, not a rebuild.
  - `VITE_API_URL` is **required** (`${VITE_API_URL:?set VITE_API_URL}`); startup fails if unset.
  - Defaults: locale `en` (default and fallback), log level `warn`, Axios timeout `30000`, max upload `5242880` bytes.
  - Optional telemetry and features, disabled when empty: Faro (`VITE_FARO_*`, app name defaults to `frontend`, environment to `production`), Umami (`VITE_UMAMI_*`), `VITE_TOURS_ENABLED`, `VITE_API_SSE`.
  - `/.well-known/security.txt` (`VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES`, `VITE_SECURITY_POLICY_URL`) is published only when both CONTACT and EXPIRES are set.
  - Search indexing (`VITE_ROBOTS_INDEX`, `VITE_SITEMAP_URL`) is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening** – `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, and a `/tmp` tmpfs (`mode=1777,size=16m,noexec,nosuid`). The tmpfs holds nginx's pid and temp files and `/tmp/runtime`, where the entrypoint writes `config.js`. The image runs as uid 101 (`nginx-unprivileged`).
- **`restart: unless-stopped`**.
- **Port mapping** – `127.0.0.1:${FRONTEND_PORT:-8080}:8080`, bound to loopback only.

## Relationships
- **`docker-compose.yml`** – the development counterpart. This file is the production stack; the two are used with different commands.
- **`INSTALL.md` / `README.md`** – related documentation neighbors. The file content does not reference them directly.
- **CI/release workflows, `github/dependabot.yml`, `index.html`** – listed as graph neighbors, but this file shows no direct interaction with them.
- **The API** – deliberately not a service here. The only link is `VITE_API_URL` plus the API's published OpenAPI contract.

## Notes
- Values come from a `.env` file beside this one or from the shell.
- TLS must be terminated by a reverse proxy in front. The API sets authentication cookies that must not cross a plain-HTTP hop.
- The container listens on 8080 because uid 101 cannot bind ports below 1024.
- To rehearse a full deployment locally, start the API's own `docker-compose.production.yml` first, then build this with `VITE_API_URL=http://localhost:3000`.
- Usage: `docker compose -f docker-compose.production.yml up -d --build`.

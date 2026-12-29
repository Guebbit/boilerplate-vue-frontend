---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: df90561d92a538b06f8d11fb06badcc0f811e79d7250b377846bbcb6e8ad1ab7
generated_at: 2026-12-29T05:02:02.241711+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production stack for the frontend. It builds the static Vite bundle with `docker/Dockerfile.production` and serves it with nginx. The development stack in `docker-compose.yml` is separate; it bind-mounts the working tree and runs the Vite dev server. Run it with `docker compose -f docker-compose.production.yml up -d --build`.

## Key elements
- **`frontend` service**: the only service. It builds from the repo root context.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only build-time value, because Vite bakes it into asset URLs. Changing it needs a rebuild.
- **`environment:` block**: all other `VITE_*` settings, interpolated from a sibling `.env` file or the shell.
  - The entrypoint scripts in `docker/docker-entrypoint.d/` write these into `/config.js` at every container start, so changing them needs only `up -d`.
  - `VITE_API_URL` is required (`:?` form) and has no default. Other settings have defaults: locale `en`, log level `warn`, Axios timeout `30000`, max upload `5242880` bytes.
  - Optional telemetry: Faro (`VITE_FARO_*`) and Umami (`VITE_UMAMI_*`). Unset values disable the integration.
  - `VITE_TOURS_ENABLED`, `VITE_API_SSE`.
  - `VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and `VITE_SECURITY_POLICY_URL` feed `/.well-known/security.txt`. It is published only when both CONTACT and EXPIRES are set.
  - `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing. Indexing is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening**:
  - `read_only: true`
  - `cap_drop: [ALL]`
  - `no-new-privileges:true`
  - A 16 MB `/tmp` tmpfs mounted `noexec,nosuid`. The nginx pid and temp files and `/tmp/runtime` (where `config.js` is written) live there.
- **`ports`**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`.
- **`restart: unless-stopped`**.

## Relationships
- **SECURITY.md**: the `VITE_SECURITY_*` variables here configure the published `/.well-known/security.txt`. The hardening comments cite the CIS Docker Benchmark.
- **INSTALL.md**: the deploy-side counterpart. This file is the compose definition for a production deployment.

## Notes
- The port is bound to loopback only. Put a TLS-terminating reverse proxy in front, because the API sets authentication cookies that must not cross plain HTTP.
- The container listens on 8080 because the image runs as uid 101 (`nginx-unprivileged`), which cannot bind ports below 1024.
- The API is deliberately not a service here. The two repositories deploy independently, and declaring it here would hide version skew. The link between them is `VITE_API_URL` plus the API's OpenAPI contract.
- To rehearse a full deployment locally, bring up the API's own `docker-compose.production.yml` first. Then build this stack with `VITE_API_URL=http://localhost:3000`.

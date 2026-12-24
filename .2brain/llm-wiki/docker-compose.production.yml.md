---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: 594a13652f80bd4d63fbd0b3d764b622d839d2b70242e8e9ee9f6ca2c93905fe
generated_at: 2026-12-24T23:12:42.324113+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose
Production Docker Compose stack for the frontend. Unlike the development `docker-compose.yml` (bind-mounted tree, Vite dev server), this builds the static bundle and serves it with nginx. One image is built and configured at container start, so changing settings means `up -d` rather than a rebuild.

## Key elements
- **`frontend` service**: the only service. It is built from `docker/Dockerfile.production` with the repo root as context.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only build-time value, because Vite bakes it into asset URLs.
- **`environment:` block**: runtime config interpolated from a sibling `.env` file or the shell. `docker/docker-entrypoint.d/` writes these values into `/config.js` at every start. Groups:
  - **Required**: `VITE_API_URL` uses `:?`, so start-up fails if it is unset.
  - **App/runtime**: `VITE_API_SSE`, default and fallback locale (`en`), `VITE_APP_LOG_LEVEL` (default `warn`), `VITE_AXIOS_TIMEOUT` (30000), `VITE_MAX_UPLOAD_BYTES` (5242880).
  - **Telemetry (optional)**: Faro (`VITE_FARO_*`), Umami (`VITE_UMAMI_*`), `VITE_TOURS_ENABLED`. An unset value disables the integration.
  - **`security.txt`**: `VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and `VITE_SECURITY_POLICY_URL`. The file is published only when both CONTACT and EXPIRES are set.
  - **Search indexing**: `VITE_ROBOTS_INDEX` (off unless `true`) and `VITE_SITEMAP_URL`.
- **Hardening**: `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, and a `/tmp` tmpfs (16m, `noexec,nosuid`, mode 1777). The image runs as uid 101 (`nginx-unprivileged`).
- **`ports`**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`, bound to loopback only.
- **`restart: unless-stopped`**.

## Relationships
- `docs/operate/environment.md`: the file points there for the search-indexing variable (`VITE_ROBOTS_INDEX`), so it is the reference for the environment variables.
- `SECURITY.md`: the `VITE_SECURITY_*` variables configure the published security contact file, and the hardening settings follow the CIS Docker Benchmark. The file itself doesn't reference `SECURITY.md`.
- `github/workflows/ci.yml` and `github/workflows/image-scan.yml`: these are graph neighbors, but the file contains nothing about how they use it.

## Notes
- The build uses `docker/Dockerfile.production`, and the entrypoint scripts in `docker/docker-entrypoint.d/` render the runtime config.
- The API's own `docker-compose.production.yml` belongs to a separate repository and is deliberately not included here. The two connect only through `VITE_API_URL` and the API's OpenAPI contract.
- TLS is not handled here. The port is loopback-only, so put a TLS-terminating reverse proxy in front. The API sets auth cookies that must not cross plain HTTP.
- The container listens on 8080 because uid 101 cannot bind ports below 1024.
- Because the root filesystem is read-only, the entrypoint writes `config.js` and similar files to `/tmp/runtime` on the tmpfs. `noexec` means nothing written there can be run.
- To rehearse a full deployment locally, start the API's production compose first. Then build this stack with `VITE_API_URL=http://localhost:3000`.

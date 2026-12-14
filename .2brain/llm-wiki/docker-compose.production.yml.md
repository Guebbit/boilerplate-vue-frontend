---
source: docker-compose.production.yml
source_sha256: 934ee5e5577224753288be06e758d0497ae320d1c03ee58def57daf9b9538d2c
context_sha256: 165ffe42c0432b513d921fe7a32fabdf41dc6d9cd9712383c7bc298161bca9e4
generated_at: 2026-12-14T07:34:11.667444+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.production.yml

## Purpose

Compose file for the production frontend stack. Unlike `docker-compose.yml` (the development stack, which bind-mounts the working tree and runs the Vite dev server), this builds the static bundle and serves it with nginx. One image is built, and runtime configuration is supplied when the container starts.

Usage:
```
docker compose -f docker-compose.production.yml up -d --build
docker compose -f docker-compose.production.yml logs -f frontend
```

## Key elements

- **`frontend` service**: the only service. It is built from the repo root using a production Dockerfile.
- **Build arg `VITE_APP_BASE_URL`** (default `/`): the only build-time value, because Vite bakes it into asset URLs. Changing it requires a rebuild.
- **`environment:` block**: all other `VITE_*` settings, written into a generated `config.js` at each container start by an entrypoint script directory. Changing them needs only `up -d`.
  - `VITE_API_URL` is required (`:?` syntax), so compose fails if it is unset.
  - Defaults: locales `en`, log level `warn`, axios timeout `30000`, max upload `5242880` bytes.
  - Optional telemetry: Faro (`VITE_FARO_*`, with app name `frontend` and environment `production` as defaults), Umami (`VITE_UMAMI_*`) and `VITE_TOURS_ENABLED`. An unset value disables the integration.
  - `VITE_SECURITY_CONTACT`, `VITE_SECURITY_EXPIRES` and `VITE_SECURITY_POLICY_URL` feed `/.well-known/security.txt`. It is published only when both CONTACT and EXPIRES are set.
  - `VITE_ROBOTS_INDEX` and `VITE_SITEMAP_URL` control search indexing. Indexing is off unless `VITE_ROBOTS_INDEX` is `true`.
- **Hardening**:
  - `read_only: true`
  - `cap_drop: [ALL]`
  - `no-new-privileges:true`
  - A `/tmp` tmpfs (16m, `noexec,nosuid`, mode 1777) for nginx pid and temp files and for the runtime directory where the entrypoint writes its generated config.
  - The image runs as uid 101 (`nginx-unprivileged`).
- **`restart: unless-stopped`**
- **Port mapping**: `127.0.0.1:${FRONTEND_PORT:-8080}:8080`.

## Relationships

- **`docker-compose.yml`**: the development counterpart. The two are alternative stacks, and this file's header contrasts them.
- **API repository**: connected only through `VITE_API_URL`. The API is deliberately not a service here, so the two deploy independently. For a local rehearsal, start the API's own `docker-compose.production.yml` first, then build this with `VITE_API_URL=http://localhost:3000`.

## Notes

- Values come from a `.env` file beside this file or from the shell environment.
- The port is bound to loopback only. TLS must be terminated by a reverse proxy in front, because the API sets authentication cookies that must not cross plain HTTP.
- The container port is 8080 because uid 101 cannot bind ports below 1024.
- The file does not mention `README.md`, `SECURITY.md`, `index.html` or `github/workflows/ci.yml`. The `security.txt` variables are the only visible security-policy link.

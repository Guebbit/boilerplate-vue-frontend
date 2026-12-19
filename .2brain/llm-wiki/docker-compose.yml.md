---
source: docker-compose.yml
source_sha256: a6518316e70e1272be087892a7fc7ca573ffe64e09413a910d8cf350ff278159
context_sha256: d6f24c5e6b5cd123eb6894fa93deb9472edd8dbc9449ba12ba58f36ff4dc7cea
generated_at: 2026-12-19T05:56:42.898917+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.yml

## Purpose
Development Docker Compose configuration for the frontend. It defines two services: `app`, the Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.

## Key elements
- **`app` service**
  - Built from `docker/Dockerfile` with the repo root as context, and set to `restart: unless-stopped`.
  - Publishes `${VITE_APP_PORT:-8080}` on the same port inside and outside the container.
  - Sets only `NODE_ENV=development`, `VITE_APP_PORT`, `VITE_API_URL` (default `http://localhost:3000`) and `VITE_API_SSE` (default `http://localhost:3000/observability/events`) under `environment:`.
  - Bind-mounts the repo at `/app` (`:Z`) and keeps an anonymous volume at `/app/node_modules`.
  - Runs `npm run dev -- --host 0.0.0.0` through `sh -c`.
- **`docs` service**
  - Built from `docker/Dockerfile.docs`.
  - Gets `.git` through `additional_contexts: gitdir: .git`, because the docs build reads git history for "last updated" dates.
  - Maps host `${VITE_DOCS_PORT:-8090}` to container port 80.

## Relationships
- `docker-compose.production.yml` is the production counterpart to this dev stack. Both configure the same frontend, so a change to services or ports here may need a matching change there.
- `github/workflows/image-scan.yml` is linked in the dependency graph. Nothing in this file refers to it directly.

## Notes
- **Do not add other variables to `app.environment`.** Compose `environment:` values become `process.env`, and Vite's `loadEnv` applies `process.env` after the `.env` files. Anything listed there would override `.env` and could no longer be changed by editing it. Faro, Umami, locales and debug flags reach the app through the bind-mounted `.env`.
- **Stale `node_modules` volume.** The anonymous volume is filled from the image only once, when it is first created. After a dependency change, rebuilding the image alone leaves the old install in place. Vite then fails with errors like `Cannot find package 'x' imported from vite.config.ts`. Use `npm run compose:rebuild`, which runs `down -v`. `compose:restart` is not enough.
- **`--host 0.0.0.0` is set here and not in the `dev` script.** Vite binds to 127.0.0.1 by default, which makes the published port unreachable from the host. Keeping the flag out of the script avoids exposing the server to the LAN when running outside Docker.
- **Docs build needs a real `.git` directory.** Build from a checkout whose `.git` is a directory, not a linked worktree, where `.git` is a pointer file.
- **Port allocation.** The host-port block 8080-8099 belongs to this repo. The paired backend owns 3000-3099 and serves its own docs on 3090.

---
source: docker-compose.yml
source_sha256: a6518316e70e1272be087892a7fc7ca573ffe64e09413a910d8cf350ff278159
context_sha256: 0e9243f518a8144e774dedfea7216cb58aa0945e1ef5ce58bb346a95b6e59c91
generated_at: 2026-12-24T23:23:04.519260+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.yml

## Purpose
Defines the development Docker Compose setup for the frontend. It runs two services: `app`, the Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.

## Key elements
- **`app` service**
  - Builds from `docker/Dockerfile` with the repo root as context, and restarts `unless-stopped`.
  - Publishes `${VITE_APP_PORT:-8080}` on the same port inside and outside the container. `vite.config.ts` reads that variable.
  - Sets only `NODE_ENV=development`, `VITE_APP_PORT`, `VITE_API_URL` (default `http://localhost:3000`) and `VITE_API_SSE` (default `http://localhost:3000/observability/events`).
  - Bind-mounts `.:/app:Z`, which also supplies `.env` to Vite.
  - Adds an anonymous volume at `/app/node_modules` so the container keeps its own dependencies.
  - Runs `npm run dev -- --host 0.0.0.0`.
- **`docs` service**
  - Builds from `docker/Dockerfile.docs`.
  - Passes `.git` as the named additional build context `gitdir`, so VitePress can read history for "last updated" dates.
  - Publishes `${VITE_DOCS_PORT:-8090}` on container port 80.

## Relationships
- `docker-compose.production.yml` is the production counterpart to this dev-oriented file. Both are graph neighbors. This file's contents show no other interaction with it.

## Notes
- **Don't move other variables into `environment:`.** Faro, Umami, locales and debug flags reach the app through the bind-mounted `.env`. Compose `environment:` values become `process.env`, and Vite's `loadEnv` applies `process.env` after the `.env` files. Anything listed there would override `.env` and could no longer be changed by editing it.
- **The `node_modules` volume goes stale.** The anonymous volume is filled from the image only once, when it is first created. After a dependency change, the container runs new source against old modules. Vite then fails with `Cannot find package 'x' imported from vite.config.ts`.
  - Fix this with `npm run compose:rebuild`, which uses `down -v`. Rebuilding the image alone does nothing for this volume, and `compose:restart` is not enough.
- **`--host 0.0.0.0` is set in the compose command, not the `dev` script.** Vite binds to 127.0.0.1 by default, so the published port would reach nothing. Keeping the flag out of the script avoids exposing the host dev server to the LAN.
- **Build `docs` from a checkout whose `.git` is a directory.** In a linked worktree `.git` is a pointer file, so it won't work as the `gitdir` context.
- **Port blocks.** `8090` falls in this repo's 8080–8099 host-port block. The paired backend uses 3000–3099 and serves its docs on 3090.

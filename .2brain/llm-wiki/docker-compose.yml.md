---
source: docker-compose.yml
source_sha256: a6518316e70e1272be087892a7fc7ca573ffe64e09413a910d8cf350ff278159
context_sha256: 0e9243f518a8144e774dedfea7216cb58aa0945e1ef5ce58bb346a95b6e59c91
generated_at: 2026-12-14T07:34:25.024606+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.yml

## Purpose
Development Docker Compose configuration for the frontend. It defines two services: `app`, a Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.

## Key elements
- **`app` service**
  - Builds from `docker/Dockerfile` with the repo root as context, and uses `restart: unless-stopped`.
  - Publishes `${VITE_APP_PORT:-8080}` on the same port inside and outside the container. `vite.config.ts` reads that value.
  - Sets only `NODE_ENV=development`, `VITE_APP_PORT`, `VITE_API_URL` (default `http://localhost:3000`) and `VITE_API_SSE` (default `http://localhost:3000/observability/events`).
  - Bind-mounts the repo at `/app` (`:Z`), so the host `.env` reaches Vite.
  - Adds an anonymous volume at `/app/node_modules` so the container keeps its own dependency tree.
  - Runs `npm run dev -- --host 0.0.0.0`.
- **`docs` service**
  - Builds from `docker/Dockerfile.docs`, with `.git` passed as the named additional context `gitdir`.
  - Publishes `${VITE_DOCS_PORT:-8090}` on container port 80.

## Relationships
- `docker-compose.production.yml` is the production counterpart. This file is the development setup, with a live-reload dev server and a bind-mounted source tree. This page does not describe how the two files are layered or merged.

## Notes
- **Do not add other env vars to `environment:`.** Everything else (Faro, Umami, locales, debug flags) is meant to come from the bind-mounted `.env`. Compose `environment:` entries become `process.env`, which Vite's `loadEnv` applies after the `.env` files. Anything listed here would override `.env` and could no longer be changed by editing it.
- **Stale `node_modules`.** The anonymous volume is populated from the image once, when it is first created. After a dependency change, rebuilding the image alone does nothing. Use `npm run compose:rebuild`, which runs `down -v`, not `compose:restart`. The symptom of a stale volume is a "Cannot find package 'x'" error from Vite's config file.
- **`--host 0.0.0.0` is set in the compose command, not in the `dev` script.** Vite binds to 127.0.0.1 by default, which the published port cannot reach from outside the container. Keeping the flag out of the script avoids exposing the server to the LAN when running on the host.
- **Docs build needs a real `.git` directory.** Build from a checkout where `.git` is a directory, not a linked worktree, where it is a pointer file. The docs build uses git history for each page's "last updated" date.
- **Port blocks.** The docs port 8090 falls in this repo's 8080-8099 host-port block. The paired backend uses 3000-3099, with its own docs on 3090.

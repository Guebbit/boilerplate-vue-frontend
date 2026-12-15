---
source: docker-compose.yml
source_sha256: a6518316e70e1272be087892a7fc7ca573ffe64e09413a910d8cf350ff278159
context_sha256: de6391684a4c731a361cbed8ecbf2b42c4f5316fcb0d19c0fbfbf554d3ce7d5a
generated_at: 2026-12-14T09:22:13.715558+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.yml

## Purpose

Development Docker Compose configuration for the frontend repo. It defines two services: `app`, the Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.

## Key elements

- **`app` service**
  - Built from `docker/Dockerfile` with the repo root as context, and set to `restart: unless-stopped`.
  - Publishes `${VITE_APP_PORT:-8080}` on the same port inside and outside the container. `vite.config.ts` reads this value.
  - The `environment:` block holds only `NODE_ENV=development`, `VITE_APP_PORT`, `VITE_API_URL` (default `http://localhost:3000`) and `VITE_API_SSE` (default `http://localhost:3000/observability/events`).
  - Volumes:
    - `.:/app:Z` bind-mounts the source, which also brings in the host `.env`.
    - The anonymous volume `/app/node_modules` keeps the container's own dependency tree.
  - Runs `npm run dev -- --host 0.0.0.0` through `sh -c`.
- **`docs` service**
  - Built from `docker/Dockerfile.docs`.
  - Uses `additional_contexts: gitdir: .git`, so the build can read git history for each page's "last updated" date.
  - Maps `${VITE_DOCS_PORT:-8090}` to container port 80.

## Relationships

- `docker-compose.production.yml` is the production counterpart to this dev configuration.
- `github/workflows/image-scan.yml` is related through the dependency graph, most likely because it scans the images built from the Dockerfiles that these services reference. The file itself does not show this.
- `CLAUDE.md` is a graph neighbor. This file contains no explicit reference to it.

## Notes

- **Environment variables:** Do not move other variables, such as Faro, Umami, locales or debug flags, into `environment:`. Compose entries become `process.env`, and Vite's `loadEnv` applies `process.env` after the `.env` files, so they would override `.env` and stop responding to edits there. Those variables reach the app through the bind-mounted `.env`.
- **Stale `node_modules`:** The anonymous `/app/node_modules` volume is populated from the image only once, when it is first created. After a dependency change, rebuilding the image alone leaves the old install in place. Vite then fails with errors like `Cannot find package 'x' imported from vite.config.ts`. Use `npm run compose:rebuild`, which passes `down -v`, rather than `compose:restart`.
- **`--host 0.0.0.0`:** Vite binds to 127.0.0.1 by default, so the published port would not work inside the container. The flag is set in the compose `command` rather than the `dev` script, so running on the host does not expose the server to the LAN.
- **Docs build:** Build from a checkout whose `.git` is a directory. A linked worktree has a pointer file instead, which breaks the `gitdir` context.
- **Ports:** Port 8090 sits in this repo's 8080-8099 host-port block. The paired backend owns 3000-3099 and serves its own docs on 3090.

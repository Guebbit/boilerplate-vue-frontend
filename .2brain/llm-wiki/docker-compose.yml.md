---
source: docker-compose.yml
source_sha256: a6518316e70e1272be087892a7fc7ca573ffe64e09413a910d8cf350ff278159
context_sha256: d765495ae9bba8e27482b529b89139cfe6f514681e5b052ea6a6233f9a2fa617
generated_at: 2026-12-24T23:12:55.469639+00:00
model: claude-code:claude-sonnet-5-5
---

# docker-compose.yml

## Purpose
Docker Compose configuration for the frontend project. It defines two services: `app`, a Vue/Vite dev server, and `docs`, a VitePress static site served by Nginx.

## Key elements
- **`app` service**
  - Builds from `docker/Dockerfile` with the repo root as context, and uses `restart: unless-stopped`.
  - Publishes `${VITE_APP_PORT:-8080}` on the same port number inside and outside the container.
  - `environment` sets only `NODE_ENV=development`, `VITE_APP_PORT`, `VITE_API_URL` (default `http://localhost:3000`) and `VITE_API_SSE` (default `http://localhost:3000/observability/events`).
  - Volumes: `.:/app:Z` bind-mounts the source, and an anonymous `/app/node_modules` volume preserves the container's own dependencies.
  - Runs `npm run dev -- --host 0.0.0.0` through `sh -c`.
- **`docs` service**
  - Builds from `docker/Dockerfile.docs`.
  - Passes an `additional_contexts` entry named `gitdir`, pointing at `.git`, so the docs build can read git history for "last updated" dates.
  - Maps `${VITE_DOCS_PORT:-8090}` to container port 80.

## Relationships
- `README.md` is the only graph neighbor. It is presumably where running the stack is documented, but the compose file itself does not reference it.
- Beyond that, the compose file only refers to a host `.env` file and the npm scripts `compose:rebuild` and `compose:restart`.

## Notes
- **Do not add other variables to `environment:`.** Compose entries become `process.env`, and Vite's `loadEnv` applies `process.env` after the `.env` files. Anything listed there would override `.env` and could no longer be changed by editing it. Faro, Umami, locale and debug variables reach the app through the bind-mounted `.env`.
- **Stale `node_modules` after dependency changes.** The anonymous `node_modules` volume is filled from the image only once, when it is first created. After a dependency change, the container can run new source against old modules. Vite then fails with a `Cannot find package 'x'` error raised from the Vite config. Use `npm run compose:rebuild`, which passes `down -v`. `compose:restart` is not enough.
- **`--host 0.0.0.0` is set here, not in the `dev` script.** Vite binds to 127.0.0.1 by default, which would make the published port unreachable. Keeping the flag out of the `dev` script avoids exposing the server to the LAN when running on the host.
- **The docs build needs a real `.git` directory.** Build from a checkout whose `.git` is a directory. In a linked worktree it is a pointer file, so the build won't work there.
- **Port allocation.** The docs port 8090 sits in this repo's 8080-8099 host-port block. The paired backend owns 3000-3099 and serves its own docs on 3090.
- The `VITE_APP_PORT` value is shared by the published port and the port Vite listens on; the Vite config reads it.

---
type: task
audience: [developer]
---

# Docker & Podman

This repo ships a small `docker-compose.yml`: the Vite dev server and the VitePress docs site,
nothing else. All the infrastructure — API, Mongo, Grafana, Alloy, Umami — lives in the
[paired backend](https://github.com/Guebbit/boilerplate-node-backend) stack.

```bash
cp .env-example .env     # required, see below
npm run compose -- up    # podman by default; CONTAINER_ENGINE=docker in your shell to switch
```

`CONTAINER_ENGINE` is a **shell** variable, not a `.env` one. Compose reads `.env` — which is how
every path and port below reaches it — but npm does not, so the one thing `.env` cannot decide is
which binary npm invokes. Your engine is a property of your machine anyway, so it belongs in your
shell profile rather than in a file the repo ships.

## Container map

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 55, 'rankSpacing': 70}}}%%
flowchart LR
    Browser([Browser on the host])

    subgraph FE["This repo — docker-compose.yml"]
        App["app\nVite dev server :8080"]
        Docs["docs\nVitePress + Nginx :8090"]
    end

    subgraph BE["Paired backend stack — separate project"]
        API["app\nExpress API :3000"]
        Alloy["alloy\nFaro receiver :12347"]
        Umami["umami\nAnalytics :3080"]
    end

    Browser --> App
    Browser --> Docs
    Browser -->|"XHR / SSE — VITE_API_URL"| API
    Browser -->|"Faro telemetry"| Alloy
    Browser -->|"Umami tracker"| Umami
    App -.->|"serves JS to"| Browser

    classDef fe fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef be fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef host fill:#fef3c7,stroke:#d97706,color:#111827;
    class App,Docs fe;
    class API,Alloy,Umami be;
    class Browser host;
```

The dotted line is the whole point: **the container serves JavaScript, the browser makes the
requests.** Nothing in this compose file ever opens a connection to the backend.

## Pairing with the backend

The two stacks are separate compose projects on separate networks, and they stay that way — there
is no shared network to configure and nothing to join. The only thing crossing the boundary is
your browser, running on the host.

That single fact decides everything else: `VITE_API_URL`, `VITE_API_SSE`, `VITE_FARO_URL` and
`VITE_UMAMI_SRC` are resolved **by the browser**, so they must always be **host** ports
(`http://localhost:3000`) — never compose service names like `http://app:3000`, which only resolve
inside the backend's own network.

To run the pair, start the **backend** stack first (it owns the API, Alloy and Umami this app points at),
then this one. What has to line up on the backend's side: its CORS allowlist must include this app's origin, its
cookies must be sent with `withCredentials: true` (the session mode of a cookie sign-in; a bearer credential needs none, see [Security](../understand/security.md)), and its host ports stay in `3000–3099`.

Keeping the two host-port blocks disjoint (`8080–8099` here, `3000–3099` there) is what lets both
be up at once — the full map lives in
[Getting Started → Host port map](./run-locally.md#host-port-map).

## `.env` is required for the container too

`cp .env-example .env` is not just the host workflow. Compose bind-mounts the repo at `/app`, so
Vite reads that same `.env` from inside the container. Without it you get compose's built-in
fallbacks and nothing else: no Faro, no Umami, no locale configuration.

The compose `environment:` block therefore lists **only** the pairing-critical variables
(`VITE_APP_PORT`, `VITE_API_URL`, `VITE_API_SSE`). Everything else is
meant to arrive through the mounted `.env`.

> **Do not "helpfully" add more variables to that block.** Compose `environment:` entries become
> `process.env`, and Vite's `loadEnv` applies `process.env` _after_ the `.env` files. Anything
> listed there silently overrides `.env` and can no longer be changed by editing it — only by
> exporting a shell variable before `compose up`.

## Two things that make the container work

Both are easy to break and fail in ways that give you no error message.

**`--host 0.0.0.0` in the compose `command`.** Vite binds `127.0.0.1` by default, which inside a
container means the published port forwards to a socket nobody is listening on: `compose up`
appears to succeed and the browser gets a connection refused. It is set in the compose `command`
rather than in the `dev` script so that running on the host does not expose the dev server to your
LAN.

**The port lives in `vite.config.ts`, not in the `dev` script.** It is read from `VITE_APP_PORT`
via `loadEnv`, so the published port and the listening port cannot drift apart — the compose
mapping is `${VITE_APP_PORT}:${VITE_APP_PORT}`. `strictPort` is on: a busy port fails loudly
instead of quietly hopping to the next free one, which in a container would leave the published
port pointing at nothing. A `--port` on the command line still wins, which is how the e2e scripts
run on `E2E_APP_PORT` (`8085`).

## Running this container alone

Not usefully: it has no API to call, and there is no mode in which it answers its own requests.
Point `VITE_API_URL` at a backend — the lightest one being its
[demo profile](./demo-profile.md), which needs no containers at all.

That is deliberate: a lone container is loudly broken rather than quietly faked. A frontend that
silently answered its own requests while the backend you just started sat unreachable would look
like it works and would not.

## The docs image needs the git history {#docs-image}

VitePress prints each page's "Last updated" date from `git log` (`lastUpdated: true` in
`docs/.vitepress/config.mts`). The image build has no `.git` (`.dockerignore` drops it) and the
builder has no `git` binary, so `docker/Dockerfile.docs` installs git and takes the history as a
named build context, `gitdir`, mounted read-only for the one `docs:build` step. Compose passes it
for you (`additional_contexts`). A manual build names it:

```bash
podman build -f docker/Dockerfile.docs --build-context gitdir=.git -t boilerplate-frontend-docs .
```

Build from a checkout whose `.git` is a directory. In a linked worktree `.git` is a pointer file
and the mount gives git nothing to read. The backend's docs image does the same.

## Hardening the production container {#hardening}

`docker-compose.production.yml` runs the image the way a hardened deployment should, and the image
is built so that it still works:

| Setting                                        | What it does                                                                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nginx/nginx-unprivileged` base image          | nginx, master process included, runs as uid 101. Nothing in the container is root. The `alpine-slim` variant leaves out the xslt, geoip and image-filter modules.                                                 |
| `read_only: true`                              | The root filesystem is immutable: a compromised nginx cannot rewrite the app it serves.                                                                                                                           |
| `cap_drop: [ALL]`                              | No Linux capability. Serving a port above 1024 needs none.                                                                                                                                                        |
| `security_opt: no-new-privileges:true`         | A setuid binary cannot regain privileges.                                                                                                                                                                         |
| `tmpfs: /tmp:mode=1777,size=16m,noexec,nosuid` | The one writable place: nginx's pid and temp files, and `/tmp/runtime`, where the entrypoint writes `config.js`, `robots.txt`, `security.txt` and the robots `map` at every start. Nothing written there can run. |
| port `8080` inside the container               | uid 101 may not bind below 1024. The published host port stays `${FRONTEND_PORT:-8080}`.                                                                                                                          |

These map to the CIS Docker Benchmark: a container user (section 4); capabilities, a read-only root
filesystem and `no-new-privileges` (section 5).

**Why 8080 and not 80.** Rootless podman refuses a non-root bind on port 80 even inside the
container's own network namespace unless the host lowers `net.ipv4.ip_unprivileged_port_start`, so
the unprivileged image cannot serve on 80 there. A proxy in front reaches the container on 8080.

Running the image by hand, give it the same flags or the entrypoint has nowhere to write:

```bash
docker run --read-only --cap-drop ALL --security-opt no-new-privileges \
  --tmpfs /tmp:mode=1777,size=16m,noexec,nosuid \
  -e VITE_API_URL=https://api.example.com -p 8080:8080 boilerplate-frontend:production
```

CI boots the image exactly like this and checks that it runs as uid 101, that a write under the web
root is refused, and that a redirect carries a relative `Location`.

## Sub-path deployments

Serving the app under a sub-path (`VITE_APP_BASE_URL=/shop/`) needs no change to this container or
its image. The container keeps serving from `/`, unchanged:

- `vite build` already prefixes every emitted asset URL with the configured base, and the router
  (`createWebHistory`) already emits `/shop/...`-prefixed routes.
- A reverse proxy placed in front of the container maps the public `/shop/...` path back to the
  container's root before forwarding the request — the proxy strips the prefix, the container
  never sees it.

This is provider-neutral: whatever sits in front (a managed load balancer, an ingress controller,
a self-hosted proxy) only needs that one path-stripping rule. Nothing in `docker/nginx.conf` is
re-anchored for a sub-path, and nothing should be — that would only need undoing the moment the
proxy in front already does it.

## TLS, HSTS and the CSP {#tls-hsts-and-the-csp}

The container speaks plain HTTP on a private network, so three things belong to whatever
terminates TLS in front of it:

- **TLS itself**: a certificate for your domain.
- **`Strict-Transport-Security`**: only the proxy knows the public scheme.
- **A `Content-Security-Policy`**: it depends on which of Faro and Umami are on and which API host
  the bundle was built against. Start with `Content-Security-Policy-Report-Only`.

`docker/nginx.conf` sets the other security headers and explains why these three are left out.

## Related pages

- [Package Scripts](../reference/package-scripts.md) — the `compose:*` helpers
- [Live E2E](./live-e2e.md) — running the real backend against this app's e2e suite
- [Observability](../operate/observability.md) — what Faro and Umami need from the backend stack

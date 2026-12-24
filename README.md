# boilerplate-vue-frontend

> Vue 3 + TypeScript SPA. Contract-first and modular.
> Paired with [`boilerplate-node-backend`](https://github.com/Guebbit/boilerplate-node-backend).

**📚 The documentation is the real reference — this file is only the door.**
Run `npm run docs:dev`, or read `docs/`.

---

## This repository: the empty tier

This is `boilerplate-vue-frontend`, the empty tier: the shell, one example module to copy (`notes`),
`admin-key`, one field that takes the shared key the backend signs in with, in dev and e2e builds, and `site`, who runs the site (the footer line, the privacy page and the legal notice). There are no accounts, no
admin screens, no storefront.

Two more tiers build on this one:

- the `core` branch of this repository: this tier plus `account`, `antibot`, `api-keys`, `locales`,
  `observability`, `users` and `webhooks`.
- `poc-shop-frontend`: core plus the shop screens.

---

## Start here

> Requires **[Node.js 24+](https://nodejs.org/)** (the repo and CI run 26, see `.nvmrc`) and `npm`.

The dev server talks to the paired backend at `http://localhost:3000` — there is no
backend-less mode. Start the backend's stack first (`npm run compose:up` in its folder), with
`NODE_ADMIN_KEY` set in its `.env`.

```bash
npm ci                    # install exactly the lockfile
cp .env-example .env
npm run dev               # http://localhost:8080
```

### Switch on

The empty tier ships everything below switched off. One line and one command or variable each:

- **Sign-in (the admin key)** — `openssl rand -hex 32` into the backend's `NODE_ADMIN_KEY`, then, in `npm run dev` or an e2e build, open the
  Login route (the key screen) and paste it. A production build has no key screen. The key stays in `sessionStorage` for that tab and goes out as the bearer.
- **Umami analytics** — the backend's `npm run compose:up:full` starts it; set `VITE_UMAMI_SRC` and
  `VITE_UMAMI_WEBSITE_ID` here (an empty id keeps the tracker out of the page). Events wait for a yes unless
  `VITE_UMAMI_REQUIRE_CONSENT` is `false`.
- **OpenTelemetry tracing** — set `OTEL_EXPORTER_OTLP_ENDPOINT` in the backend's `.env`. The browser half is
  Faro, below.
- **Browser crash reports (Faro)** — set `VITE_FARO_URL` to a Faro receiver's collect URL (core's Alloy, e.g.
  `http://localhost:12347/collect`). The empty tier ships no receiver.
- **The monitoring stack** — not in this tier: the backend's page "Add monitoring from core" lists what to copy.

→ Full setup, both modes, port map and the pre-commit gate: **[Getting Started](./docs/build/run-locally.md)**
→ What to set up by hand before it is yours (domain, TLS, brand, legal): **[INSTALL.md](./INSTALL.md)**

---

## What this is

```mermaid
flowchart LR
    SPEC["openapi.yaml<br/>asyncapi.yaml"] --> GEN["generated client<br/>+ Zod schemas"]
    GEN --> STORES["Pinia stores"]
    STORES --> VIEWS["Views"]
    VIEWS --> ROUTER["Vue Router<br/>locale-prefixed"]
    DEMO["Backend demo profile<br/>in-memory, seeded"] -.->|"dev / e2e"| STORES

    classDef spec fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef gen fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef app fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef mock fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class SPEC spec;
    class GEN gen;
    class STORES,VIEWS,ROUTER app;
    class DEMO mock;
```

Four ideas carry the whole repository:

1. **The contract is the source.** `openapi.yaml` and `asyncapi.yaml` come from the backend and
   generate the axios client, the Zod schemas and the realtime types. None of that is hand-written.
2. **A module is a value, not a convention.** Every domain declares what it needs — routes,
   navigation, locales, response schemas — in one typed object.
   `src/modules.ts` lists them. Adding a domain is one folder plus `npm run regenerate`; removing it is
   `rm -rf` plus the same.
3. **The backend is the paired half.** The app is built against it and tested against the real thing:
   its demo profile is the lightest way to have one.
4. **The tests are part of the boilerplate.** Unit, component, e2e, accessibility, visual
   regression, property and mutation testing are all wired and all run.

---

## Where things live

The tiers and the folder map live in [`docs/understand/layers.md`](docs/understand/layers.md#tiers) (`#tiers`, `#quick-map`).

---

## The map

| You want to                      | Read                                                                                                                                |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Get it running                   | [Getting Started](./docs/build/run-locally.md)                                                                                      |
| **Read the code, first time**    | **[Reading Path](./docs/understand/reading-path.md)** — nine files, in order                                                        |
| Know what one file _is_          | [File Glossary](./docs/reference/) — every file in the repo, one hop to an answer                                                   |
| Understand the shape             | [Architecture](./docs/understand/architecture.md) · [Layers](./docs/understand/layers.md) · [Modules](./docs/understand/modules.md) |
| Add or remove a domain           | [Adding & Removing a Module](./docs/build/module-lifecycle.md)                                                                      |
| Change an endpoint               | [OpenAPI Workflow](./docs/build/openapi-workflow.md)                                                                                |
| Configure something              | [Environment Variables](./docs/operate/environment.md)                                                                              |
| Look up a script                 | [Package Scripts](./docs/reference/package-scripts.md)                                                                              |
| Understand a dependency          | [Tools Explained](./docs/understand/tools-explained.md)                                                                             |
| Test something                   | [Testing overview](./docs/build/testing-and-docs.md)                                                                                |
| Know what is planned but unbuilt | [Roadmap](./docs/understand/roadmap.md)                                                                                             |
| Deploy it                        | `docker/Dockerfile.production` · `docker-compose.production.yml`                                                                    |

---

## Before you commit

```bash
npm run complete    # lint + spec lint + contract identity + format + build + unit + e2e
```

The full gate. The pre-commit hook (also run on a conflict-free merge) fixes lint and formatting on the staged files, then runs a faster subset,
`check`, `type-check-only` and `test:unit` (no build or Cypress). A lane merges on `npm run complete:light:fix`; run this one on main at the checkpoints; CI is authoritative. It takes **around ten minutes**,
mostly Cypress — start it and go do something else. `npm run complete:fix` is the same gate with lint and formatting fixed
rather than reported.

Two suites sit outside it: the live-backend e2e run (`npm run test:e2e:live`), which needs the
paired API up, and pixel diffing, which answers to the machine that took the snapshots and so runs
only in its pinned CI image (`visual.yml`).
See [Test timings](./docs/build/testing-and-docs-gates.md#test-timings) for what each layer costs.

---

## License

AGPL-3.0-or-later. See [LICENSE](./LICENSE).

Copyright (C) 2023-2026 Andrea Guerzoni. This program is free software: you can redistribute it
and/or modify it under the terms of the GNU Affero General Public License as published by the Free
Software Foundation, either version 3 of the License, or (at your option) any later version. It is
distributed WITHOUT ANY WARRANTY; see the GNU Affero General Public License for details.

This app is shipped straight to browsers, so AGPL §13 applies the same way it does to the paired
backend: if you modify it, you must offer everyone who interacts with it remotely a way to get the
Corresponding Source of your modified version, including the AGPL toolkits it bundles
(`@guebbit/vue-toolkit`, `@guebbit/js-toolkit`). This binds _you_, the operator, not your users. It
is not legal advice — some organisations forbid AGPL dependencies outright; check before adopting.

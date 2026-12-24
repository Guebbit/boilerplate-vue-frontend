---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: docs/operate/
files: 4
updated: 2026-12-24T23:35:35.757378+00:00
---

# docs/operate/

## Purpose

`docs/operate/` is the operator's guide for the built frontend. It covers how to configure a deployment, how to watch it in production, and how the analytics and consent rules work. It doesn't cover running the paired backend, which has its own Operate section.

## Key parts

- **`start.md`** is the section index. It's a "you want to… / start at…" table that routes to the three task pages.
- **`environment.md`** documents every `VITE_*` variable. It has two main parts:
  - **How values reach the browser.** A value is either baked in at build time or, for whitelisted keys, overridden when a container starts. At start, the entrypoint scripts in `docker/docker-entrypoint.d/` write `config.js`, `security.txt` and the robots settings. Code reads these through `runtimeValue()`. The page also lists what stays build-time only.
  - **Variable tables by area.** The areas are application and branding, locales, API and realtime, logging, and telemetry.
  - **Container-written outputs.** The page also explains `security.txt` and the robots/indexing behaviour.
- **`observability.md`** is the complete reference for Grafana Faro (errors, traces, web vitals) and Umami (product analytics). Both run on a self-hosted local stack and sit behind `useObservabilityStore()`. It also covers consent-driven initialisation, the event taxonomy (the browser sends pageviews and browsing events, and the backend sends business events) and how to verify the data.
- **`umami.md`** explains why Umami is used and how consent gates it. It also covers which side sends which event and lists browser-emitted events. It defers operational rules to `observability.md`.

## How it connects

- **`src/infrastructure/`**: The pages document code there. `environment.md` points to `src/infrastructure/runtime-config.ts` (`runtimeValue`, `RuntimeConfig`). `observability.md` documents `src/infrastructure/observability/store.ts`.
- **Repository root**: `environment.md` names `.env-example` as the source of truth for variables and tells you to copy it to `.env`. It also refers to the `docker/` entrypoint scripts and `docker/Dockerfile.production`.
- **`docs/reference/`**: The listed graph edge to `docs/reference/` isn't described by these pages, so there's no relationship to state.
- The pages also link to sibling doc sections: `../build/` (running locally, Docker/Podman, Lighthouse) and `../understand/` (i18n, tours, request flow).

## Where to start

Read `start.md` first for the routing table. Then read `environment.md` if you're deploying, or `observability.md` if you're monitoring. Read `observability.md` before `umami.md`, because `umami.md` leaves the rules to it.

## Connected modules
```mermaid
flowchart LR
    m_docs_operate["docs/operate/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_docs_operate --- m_docs_reference
    m_docs_operate --- m_src_infrastructure
    style m_docs_operate stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_docs_reference|docs/reference/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]]

## Files
- `docs/operate/environment.md` — type: task
- `docs/operate/observability.md` — type: task
- `docs/operate/start.md` — type: concept
- `docs/operate/umami.md` — type: task

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

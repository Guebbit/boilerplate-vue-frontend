---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: docs/operate/
files: 4
updated: 2026-12-14T09:34:26.924613+00:00
---

# docs/operate/

## Purpose

`docs/operate/` is the operator-facing section of the docs. It covers configuring the built frontend app for a deployment, monitoring it in production, and reading product analytics. Its pages are task and concept guides aimed at the operator audience, not developers building the app.

## Key parts

- **`start.md`** (concept): the section landing page. It has a table mapping each goal (set a deployment value, see errors and performance, read analytics and consent rules) to the page that covers it. It also notes that running the paired backend in production is covered by the backend's own Operate section.
- **`environment.md`** (task): explains the `VITE_*` environment variables, with `.env-example` as the source of truth.
  - Values reach the browser either baked in at build time or overridden when a container starts. The override works through a generated `config.js` read by `runtimeValue()`.
  - It documents the whitelist of keys that can be overridden at runtime and the values that stay build-time only.
  - It warns that nothing secret belongs in these values, because every value ships to every browser.
- **`observability.md`** (task): the reference for the self-hosted observability layer, which is a single Pinia store at `src/infrastructure/observability/store.ts`.
  - Grafana Faro handles errors, tracing and Core Web Vitals, sending to Grafana Alloy.
  - Umami handles product analytics.
  - It covers the architecture, consent-gated initialization, and what each tool captures. Both tools do nothing if their env vars are absent.
- **`umami.md`** (task): explains why Umami is used and how consent works (banner states, withdrawal, and the split between browser-sent and backend-sent events). It deliberately does not repeat the operational rules, which live only in `observability.md`.

## How it connects

- **Repository root:** the pages point at root-level files and code. `environment.md` names `.env-example` as its source of truth, and `observability.md` and `environment.md` refer to `src/infrastructure/` (the observability store and `runtime-config.ts`) and `docker/docker-entrypoint.d/` scripts. Neither is part of this directory.
- **`docs/reference/`:** I did not read it, so I can only say it is a connected module in the dependency graph. The pages I read do not show the specifics of that link.
- **Sibling docs:** `environment.md` links to `../build/run-locally.md` and `../build/lighthouse.md`.
- **Backend:** `start.md` and `umami.md` refer to the paired backend, for example its `NODE_ANALYTICS_REQUIRE_CONSENT` setting.

## Where to start

Read `start.md` for the routing table, then `environment.md` if you are deploying. Its build-time versus runtime explanation clears up most configuration surprises. If you are working on monitoring or analytics, read `observability.md` before `umami.md`, since it holds the operational rules.

## Connected modules
```mermaid
flowchart LR
    m_docs_operate["docs/operate/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_docs_operate --- m_docs_reference
    m_docs_operate --- m_docs_understand
    style m_docs_operate stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_reference|docs/reference/]] · [[target-repo_docs_understand|docs/understand/]]

## Files
- `docs/operate/environment.md` — type: task
- `docs/operate/observability.md` — type: task
- `docs/operate/start.md` — type: concept
- `docs/operate/umami.md` — type: task

---
[[target-repo_INDEX|← target-repo index]]

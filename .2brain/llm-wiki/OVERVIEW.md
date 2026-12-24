---
generated_at: 2026-12-24T23:35:03.772295+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository looks like a modular frontend web application with a documentation site, an operations toolchain, and a large test and quality suite. The evidence for this is below.

## What it appears to be

- **Modular app.** The source is split into `src/app`, `src/infrastructure`, `src/modules` and `src/ui`. The docs name modules such as `notes`, `site`, `start` and `admin-key`. For example, `src/modules/notes/store.ts` is one of the most connected files.
- **Layered design.** The docs describe layers, a domain layer (DDD), extension points, i18n, browser storage, loading state and a design system. They are under `docs/understand/`.
- **Contracts.** `asyncapi.yaml` and `contracts/` hold `authorization-keys.generated.yaml`, `cookies.yaml` and `frontend-links.yaml`. These appear to be machine-readable contracts that the docs reference.
- **Container deployment.** `docker-compose.yml`, `docker-compose.production.yml` and `docker/docker-entrypoint.d/` are present. The entrypoint scripts generate runtime config, `security.txt` and `robots.txt` when the container starts.
- **Operations docs.** `docs/operate/` covers environment, observability and Umami analytics.
- **Testing and quality tooling.**
  - Unit tests live under `tests/`, with shared helpers in `tests/support/` such as `stub.ts`, `unit/wire-modules.ts`, `unit/fixtures.ts` and `e2e/a11y-sweep.ts`.
  - Cypress is configured in `cypress.config.ts`, and `scripts/e2e/run-shards.ts` handles sharded E2E runs.
  - `scripts/lighthouse/evaluate.ts` suggests Lighthouse checks.
  - `tests/unit/scripts/mutation/ci/waves.spec.ts` suggests mutation testing in CI.
- **Documentation site.** `docs/` is a VitePress site (`docs/.vitepress/config.mts`) with a Mermaid diagram component.

## Documentation map

| Area | Location | Contents |
|---|---|---|
| Concepts | `docs/understand/` | Architecture, layers, domain, modules, design system, i18n, content style, reading path |
| Module pages | `docs/modules/` | `admin-key`, `notes`, `site`, `start` |
| Operations | `docs/operate/` | Environment, observability, Umami, start |
| Reference | `docs/reference/` | Contracts, endpoints, glossary, scripts, package scripts and dependencies, per-directory source and test references |
| Root docs | repository root | `README.md`, `ARCHITECTURE.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `INSTALL.md`, `SECURITY.md` |

## How the parts relate

- `src/app` presumably wires the application together. `src/modules` holds the feature modules, `src/ui` holds shared UI, and `src/infrastructure` holds cross-cutting utilities. For example, `src/infrastructure/utils/logger.ts` is used by about 28 files.
- Contracts in `contracts/` and `asyncapi.yaml` define interfaces that the code and docs both refer to.
- The `scripts/` folder and the Docker entrypoints are the tooling around the app, covering build, test and quality checks, and container runtime setup.
- `tests/` mirrors the source and scripts, and its support helpers are shared across many specs.

## Where to start reading

1. `README.md`, then `INSTALL.md` to get it running.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md`.
3. `docs/understand/reading-path.md`, which looks like the guided route through the docs.
4. `docs/understand/layers.md` and `docs/understand/modules.md`, then a module page such as `docs/modules/notes.md`.
5. `CONTRIBUTING.md` and `CLAUDE.md` for working conventions.
6. `docs/reference/` when you need specifics: scripts, endpoints, contracts and the glossary.
7. `docs/operate/` if you are deploying or running it.

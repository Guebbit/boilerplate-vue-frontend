---
generated_at: 2026-12-19T06:50:42.684836+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository looks like a web frontend application with a VitePress documentation site, a large test suite, and Docker-based deployment. The description below is inferred from file names and the dependency graph. The docs themselves are the authoritative source.

## What it appears to do

- **Application code** lives under `src/`. The reference docs split it into `src/app`, `src/modules`, `src/infrastructure` and `src/ui`. The docs and file names point to a domain-driven design (`docs/understand/domain-layer-ddd.md`) with a documented design system.
- **Feature modules** each have a page under `docs/modules/`: `account`, `users`, `notes`, `api-keys`, `webhooks`, `antibot`, `site`, `start`, `locales`, `locales-overrides`, `observability` and `observability-dashboard`. `src/modules/account/index.ts` is one of the most connected files in the graph.
- **Cross-cutting infrastructure** includes `src/infrastructure/utils/logger.ts`, which about 59 files depend on.
- **Contracts and API surface** are in `contracts/` (`authorization-keys.generated.yaml`, `cookies.yaml`, `frontend-links.yaml`) and `asyncapi.yaml`. Test helpers named `orval-fixture-schema.ts` suggest the API client types are generated with Orval.
- **Deployment** uses `docker-compose.yml` and `docker-compose.production.yml`. Scripts in `docker/docker-entrypoint.d/` generate the runtime config, `security.txt` and `robots.txt` when the container starts.
- **Operations and analytics** are covered in `docs/operate/` (environment, admin dashboard, observability, Umami).

## Testing and quality tooling

- **Unit tests** are in `tests/unit`. Shared helpers in `tests/support/unit/` are the most connected files in the graph: `wire-modules.ts` (99 connections), `orval-fixture-schema.ts`, `fixtures.ts`, and `tests/support/stub.ts`.
- **End-to-end tests** use Cypress (`cypress.config.ts`) with `tests/support/e2e/steps.ts` and `harness.ts`.
- **Mutation testing** is set up in CI. `tests/unit/scripts/mutation/ci/waves.spec.ts` is among the most connected files.
- **Lighthouse** scripts live in `scripts/lighthouse/`. `evaluate.ts` has 28 connections.

## Documentation layout (`docs/`)

| Folder | Purpose |
| --- | --- |
| `understand/` | Architecture, DDD, design system, browser storage, content style |
| `modules/` | One page per feature module |
| `operate/` | Environment, start, observability, admin dashboard, Umami |
| `reference/` | Endpoints, contracts, glossary, scripts, package scripts and dependencies, and per-area source and test references |

The site is built with VitePress (`docs/.vitepress/`), including a Mermaid diagram component.

## Where to start reading

1. `README.md`, then `INSTALL.md` and `CONTRIBUTING.md`.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md` for the overall structure.
3. `CLAUDE.md` for conventions aimed at AI contributors.
4. `docs/reference/src-app.md`, `src-modules.md`, `src-infrastructure.md` and `src-ui.md` to map the source tree.
5. A module page in `docs/modules/`, such as `account.md`, then the matching code in `src/modules/`.
6. `docs/reference/tests.md` and `tests-e2e.md` before changing behavior.
7. `docs/operate/environment.md` and `docs/reference/contracts.md` for configuration and external contracts.
8. `SECURITY.md` for security policy.

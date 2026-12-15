---
generated_at: 2026-12-14T12:50:16.932359+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository looks like a frontend web application. The evidence points to a modular, domain-driven `src/` tree. It ships as a Docker container with runtime configuration and has a large unit and Cypress end-to-end test suite. The file list is truncated (about 1,150 files), so this page is inferred from file names and the dependency graph, not from reading the code.

## What it appears to do

- **Domain modules** are documented under `docs/modules/`: `account`, `users`, `api-keys`, `webhooks`, `notes`, `antibot`, `locales` and `locales-overrides`, `observability` and `observability-dashboard`, `site`, and `start`.
- **Operations** are documented under `docs/operate/`: an admin dashboard, environment variables, observability, and Umami (analytics).
- **API contracts** include `asyncapi.yaml` and `contracts/` (`authorization-keys.generated.yaml`, `cookies.yaml`, `frontend-links.yaml`). The `orval-fixture-schema` test helper suggests the API client is generated with Orval from an OpenAPI schema.
- **Packaging** uses `docker-compose.yml`, `docker-compose.production.yml`, and `docker/docker-entrypoint.d/` scripts. These scripts generate runtime config, `security.txt`, and `robots` at container start.

## Main areas

| Area | Role |
|---|---|
| `src/app`, `src/modules`, `src/infrastructure`, `src/ui` | Application code, split into app wiring, domain modules, infrastructure, and UI. Each has a page under `docs/reference/`. `src/modules/account/index.ts` and `src/infrastructure/utils/logger.ts` are heavily connected hubs. |
| `contracts/`, `asyncapi.yaml` | Machine-readable contracts for authorization keys, cookies, frontend links, and async messaging. |
| `tests/` | Unit tests and Cypress E2E tests. The most-connected files are shared helpers: `tests/support/unit/wire-modules.ts` (99 connections), `tests/support/unit/orval-fixture-schema.ts`, `tests/support/stub.ts`, `tests/support/unit/fixtures.ts`, and `tests/support/e2e/{steps,harness,commands}.ts`. `cypress.config.ts` configures E2E. |
| `scripts/` | Tooling, including a Lighthouse evaluation script (`scripts/lighthouse/evaluate.ts`). |
| `docker/`, compose files | Container build and runtime configuration. |
| `docs/` | A VitePress site (`docs/.vitepress/`, with a Mermaid diagram component) that holds the wiki. |

The docs are grouped into `understand/`, `modules/`, `operate/`, and `reference/`.

- `docs/understand/` covers architecture, the DDD domain layer, browser storage, content style, and design-system and design-judgement guidance.
- `docs/reference/` covers endpoints, contracts, the glossary, package scripts and dependencies, ops, and the test suites.

## Where to start reading

1. `README.md`, then `INSTALL.md` to get it running.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md`, then `docs/understand/domain-layer-ddd.md` for the layering.
3. `CLAUDE.md` and `CONTRIBUTING.md` for the conventions used when changing code.
4. `docs/reference/src-modules.md` and the relevant `docs/modules/*.md` page for the domain you care about.
5. `docs/reference/contracts.md` and `docs/reference/endpoints.md` for the external interfaces.
6. `docs/reference/tests.md` and `docs/reference/tests-e2e.md`, plus `tests/support/`, before writing tests.
7. `docs/operate/environment.md` and `SECURITY.md` for deployment configuration and security policy.

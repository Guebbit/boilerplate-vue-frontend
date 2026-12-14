---
generated_at: 2026-12-14T09:33:44.289493+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository appears to be a TypeScript web frontend (an admin/operations-style UI) with a Docker-based deployment, an extensive VitePress documentation site, and contract-driven integration with a backend. The evidence is the file listing only. I have not read the source, so the descriptions below are inferred from file and directory names.

## What it appears to do

- **Frontend application** under `src/`. Reference pages split it into `src/app`, `src/infrastructure`, `src/modules` and `src/ui`. The `docs/understand/` pages cover layers, a domain layer (DDD), i18n, a design system, loading state and browser storage.
- **Feature modules.** `docs/modules/` has pages for `admin-key`, `notes`, `site` and `start`. Screenshots under `work/polish/` suggest further screens such as webhook subscriptions, locales/dictionary, products and an observability audit log. These are inferred only from image names.
- **Runtime configuration at container start.** Scripts in `docker/docker-entrypoint.d/` generate runtime config (`40-`), `security.txt` (`41-`) and `robots.txt` (`42-`). `docker-compose.yml` and `docker-compose.production.yml` define the local and production setups.
- **Machine-readable contracts.** `asyncapi.yaml` and `contracts/` (`authorization-keys.generated.yaml`, `cookies.yaml`, `frontend-links.yaml`) describe interfaces. `docs/reference/contracts.md` and `docs/reference/endpoints.md` document them.
- **Quality tooling.**
  - Cypress is configured in `cypress.config.ts`, with end-to-end tests documented in `docs/reference/tests-e2e.md`.
  - Shared test helpers live in `tests/support/` (`stub.ts`, `unit/wire-modules.ts`).
  - `scripts/lighthouse/evaluate.ts` suggests Lighthouse performance checks.
  - `work/polish/` holds before/after visual-polish screenshots.

## Main areas and how they relate

| Area | Role |
|---|---|
| `src/app`, `src/modules`, `src/ui`, `src/infrastructure` | Application code, layered as the architecture docs describe. `src/infrastructure/utils/logger.ts` is widely depended on (27 files). |
| `contracts/`, `asyncapi.yaml` | Interface definitions that the app and docs reference. |
| `tests/`, `cypress.config.ts` | Unit and E2E tests. `tests/support/stub.ts` is the most-connected file (29 files). |
| `scripts/` | Tooling scripts, including Lighthouse evaluation. |
| `docker/`, `docker-compose*.yml` | Packaging, runtime config and deployment. |
| `docs/` (VitePress, config in `docs/.vitepress/`) | Documentation, grouped into `understand/`, `modules/`, `operate/` and `reference/`. Mermaid diagrams are supported through a custom theme component. |
| `work/polish/` | Visual QA screenshots, not source code. |

## Where to start reading

1. `README.md`, then `INSTALL.md` for setup.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md`. Follow with `docs/understand/reading-path.md`, which looks like the intended guided route.
3. `docs/understand/layers.md` and `docs/understand/modules.md` for code structure. For adding or removing features, see `docs/understand/modules-adding-and-deleting.md` and `docs/understand/extension-points.md`.
4. `docs/reference/src-*.md` for per-area code reference, and `docs/reference/contracts.md` for the interfaces.
5. `docs/operate/` (`environment.md`, `observability.md`, `start.md`) for running and configuring deployments.
6. `CONTRIBUTING.md`, `CLAUDE.md` and `SECURITY.md` for contribution rules, AI-assistant guidance and security policy.

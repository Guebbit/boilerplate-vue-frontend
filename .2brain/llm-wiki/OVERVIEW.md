---
generated_at: 2026-12-19T04:51:14.256189+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository looks like a modular frontend web application with an extensive documentation site, a contract-driven integration surface, and a large automated test and quality-tooling setup. The evidence is file names and documentation titles only. Details below are inferred from them and not confirmed against source code.

## What it appears to be

- **A frontend app, built from feature modules.** `docs/modules/*` (`admin-key`, `notes`, `site`, `start`) and `docs/understand/modules.md` suggest the app is split into modules. `docs/understand/modules-adding-and-deleting.md` and `extension-points.md` describe how modules are added or removed.
- **Layered, with DDD leanings.** `docs/understand/layers.md`, `layers-decisions.md`, `domain-layer.md` and `domain-layer-ddd.md` describe a layered architecture. The reference pages `src-app`, `src-infrastructure`, `src-modules` and `src-ui` match the source layout: `src/app`, `src/infrastructure`, `src/modules` and `src/ui`.
- **Design-system and UX guidance.** The `design-system*`, `design-judgement`, `content-style`, `i18n`, `loading-state` and `browser-storage` pages cover UI conventions.
- **Contracts as the integration surface.**
  - `asyncapi.yaml` describes asynchronous messaging.
  - `contracts/` holds `authorization-keys.generated.yaml`, `cookies.yaml` and `frontend-links.yaml`.
  - `docs/reference/contracts.md` and `endpoints.md` document them.
- **Containerised deployment.** `docker-compose.yml` and `docker-compose.production.yml` define the stack. `docker/docker-entrypoint.d/` has startup scripts that generate runtime config, `security.txt` and `robots.txt`.
- **Operations and observability.** `docs/operate/` covers environment, observability and Umami analytics, and `SECURITY.md` is present.
- **Heavy testing and quality tooling.**
  - Cypress (`cypress.config.ts`) is used for end-to-end tests, and `tests/` has unit tests and shared support code such as `tests/support/stub.ts` and `wire-modules.ts`.
  - `scripts/` includes Lighthouse evaluation (`scripts/lighthouse/evaluate.ts`).
  - The test tree includes mutation-testing CI code (`tests/unit/scripts/mutation/ci/waves.spec.ts`).
  - `work/polish/...` contains screenshot artifacts from a visual polish pass.

## Documentation site

`docs/` is a Vitepress site (`docs/.vitepress/config.mts`, with a custom Mermaid diagram component in the theme). It is organised into four groups:

| Section | Purpose |
|---|---|
| `docs/understand/` | Concepts: architecture, layers, modules, design, i18n |
| `docs/modules/` | Per-module pages |
| `docs/operate/` | Running and observing the system |
| `docs/reference/` | Generated or lookup pages: scripts, package scripts and dependencies, contracts, endpoints, glossary, tests, source areas |

## Where to start reading

1. `README.md`, then `INSTALL.md` to set up and run.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md`, followed by `docs/understand/reading-path.md`, which looks like the intended guided route.
3. `docs/understand/layers.md` and `docs/understand/modules.md` for the structure of `src/`.
4. `CONTRIBUTING.md` and `CLAUDE.md` for working conventions, including guidance for AI agents.
5. `docs/reference/tests.md` and `docs/reference/glossary.md` for the test layout and terminology.
6. `docs/operate/start.md` and `docs/operate/environment.md` for deployment and configuration.

## Hubs in the dependency graph

The most connected files are test and tooling files: `tests/support/stub.ts`, `tests/support/unit/wire-modules.ts`, `src/infrastructure/utils/logger.ts` (a shared logger), `scripts/lighthouse/evaluate.ts` and `cypress.config.ts`. The most connected documentation pages are `docs/reference/tests.md` and `docs/understand/layers.md`.

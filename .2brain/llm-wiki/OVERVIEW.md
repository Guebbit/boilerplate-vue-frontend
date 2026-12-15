---
generated_at: 2026-12-15T05:44:06.380848+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This repository appears to be a web frontend application with a modular architecture. It is documented with a VitePress site, tested with unit and Cypress end-to-end tests, and shipped as a Docker image. The evidence is file names and documentation titles only, so the exact product domain isn't confirmed here.

## What the evidence shows

- **Frontend app in `src/`.** The reference pages split it into `src/app`, `src/infrastructure`, `src/modules` and `src/ui`. `docs/understand/` covers layers, a domain layer (DDD), modules, i18n, a design system, loading state and browser storage.
- **Feature modules.** `docs/modules/` has pages such as `admin-key`, `notes`, `site` and `start`. `docs/understand/modules-adding-and-deleting.md` describes how modules are added and removed.
- **Contracts.** `contracts/` holds `authorization-keys.generated.yaml`, `cookies.yaml` and `frontend-links.yaml`. `asyncapi.yaml` sits at the root and suggests an event or webhook interface. Product screenshots under `work/polish/` show screens such as webhooks subscriptions, locales dictionary and an observability audit log.
- **Deployment and operations.**
  - `docker-compose.yml` and `docker-compose.production.yml` define the containers.
  - `docker/docker-entrypoint.d/` has startup scripts that generate runtime config, `security.txt` and `robots.txt`.
  - `docs/operate/` covers environment variables, observability, Umami analytics and start-up.
- **Testing and tooling.**
  - `cypress.config.ts` configures end-to-end tests.
  - `tests/support/stub.ts` and `tests/support/unit/wire-modules.ts` are heavily shared test helpers.
  - `scripts/lighthouse/evaluate.ts` suggests Lighthouse performance checks.
  - `src/infrastructure/utils/logger.ts` is a widely used logging utility.
- **Documentation site.** `docs/` is a VitePress project (`docs/.vitepress/`, with a Mermaid diagram component). Its pages fall into `understand/`, `operate/`, `modules/` and `reference/`.

## How the pieces relate

Per `docs/understand/layers.md` and the `src-*` reference pages, the code is organised as layers: app, infrastructure, modules and UI. Modules appear to be the unit of features. The contracts define the interfaces the frontend shares with other parts of the system. The Docker setup packages the built app and generates its runtime config at container start. Tests and scripts verify it, and `docs/` documents all of this.

## Where to start reading

1. `README.md` for the purpose, then `INSTALL.md` for setup.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md` for the structure.
3. `docs/understand/reading-path.md`, which looks like the intended guided tour.
4. `docs/understand/layers.md` and `docs/understand/modules.md` before opening `src/`.
5. `docs/reference/contracts.md` and `docs/reference/endpoints.md` for the external interfaces.
6. `docs/operate/environment.md` and `docs/operate/start.md` to run or deploy it.
7. `CONTRIBUTING.md` and `CLAUDE.md` for working conventions, and `SECURITY.md` for the security policy.
8. `docs/reference/glossary.md` for domain terms.

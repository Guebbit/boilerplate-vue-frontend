---
generated_at: 2026-12-25T00:04:34.385429+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This looks like a web frontend application with a modular, domain-driven source layout. It ships as a Docker image with runtime-generated configuration, and it has extensive tests and a VitePress documentation site. This is inferred from file names and docs paths, since the source files themselves weren't provided.

## What it appears to do

- **Feature modules** are documented under `docs/modules/`: account, users, api-keys, notes, webhooks, antibot, locales (plus locale overrides), site, start, and observability (plus an observability dashboard).
- **Operator tooling** is documented under `docs/operate/`: admin dashboard, environment, observability, start, and Umami analytics.
- **Runtime packaging** uses `docker-compose.yml` and `docker-compose.production.yml`. Entrypoint scripts in `docker/docker-entrypoint.d/` generate the runtime config, `security.txt`, and `robots.txt` when the container starts.
- **Contracts** are checked in as files rather than only described in prose:
  - `asyncapi.yaml`
  - `contracts/authorization-keys.generated.yaml`
  - `contracts/cookies.yaml`
  - `contracts/frontend-links.yaml`

## Main areas

| Area | Role |
|---|---|
| `src/app`, `src/modules`, `src/infrastructure`, `src/ui` | Application code. The reference docs split it into app composition, domain modules (`src/modules/account/index.ts` is a heavily connected entry point), infrastructure (for example `utils/logger.ts`, used by about 59 files), and UI. |
| `docs/` (VitePress, `docs/.vitepress/`) | The documentation site, with Mermaid diagram support. Sections are `understand/`, `modules/`, `operate/`, and `reference/`. |
| `contracts/`, `asyncapi.yaml` | Machine-readable contracts for authorization keys, cookies, frontend links, and async messaging. |
| `tests/` | Unit tests that rely on shared support code (`tests/support/unit/wire-modules.ts`, `fixtures.ts`, `orval-fixture-schema.ts`, `tests/support/stub.ts`). E2E tests use Cypress (`cypress.config.ts`) with `tests/support/e2e/steps.ts` and `harness.ts`. |
| `scripts/` | Tooling scripts, including Lighthouse evaluation (`scripts/lighthouse/evaluate.ts`) and a mutation-testing CI wave planner (covered by `tests/unit/scripts/mutation/ci/waves.spec.ts`). |
| Root docs | `README.md`, `INSTALL.md`, `CONTRIBUTING.md`, `SECURITY.md`, `ARCHITECTURE.md`, and `CLAUDE.md` (guidance for AI assistants). |

How they relate: `src/modules` holds the domain features and `src/infrastructure` supplies shared services. `src/app` wires them together, and `src/ui` renders them. The `contracts/` files define their external interfaces. `tests/support` wires modules together and provides stubs and fixtures for unit tests. The `docs/modules/*` pages mirror the module layout.

## Where to start reading

1. `README.md`, then `INSTALL.md` for setup.
2. `ARCHITECTURE.md` and `docs/understand/architecture.md` for the structure, then `docs/understand/domain-layer-ddd.md` for the domain-layer conventions.
3. `CLAUDE.md` and `CONTRIBUTING.md` for working conventions.
4. `docs/reference/src-app.md`, `src-modules.md`, `src-infrastructure.md`, and `src-ui.md` for a map of the source tree.
5. `docs/modules/<name>.md` for the feature you're interested in.
6. `docs/operate/environment.md` and `docs/reference/contracts.md` for configuration and interface details.
7. `docs/reference/tests.md` and `docs/reference/tests-e2e.md` before changing or adding tests.
8. `docs/reference/glossary.md` for terminology.

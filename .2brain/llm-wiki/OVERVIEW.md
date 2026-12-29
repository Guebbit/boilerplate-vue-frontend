---
generated_at: 2026-12-29T05:36:51.809404+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This appears to be a TypeScript web application, a single-page app served from `index.html`. It has a large supporting layer of tooling for testing, auditing, contracts and CI. The evidence is file names and a dependency-graph summary. I haven't read the file contents, so treat the details below as inferences.

## What it does

- The app code is in `src/`. The graph shows a `src/modules/` directory (for example `src/modules/notes/store.ts`) and shared infrastructure such as `src/infrastructure/utils/logger.ts`. The module names suggest a notes feature, but the evidence doesn't show what the app does beyond that.
- The repository ships with `docker-compose.yml` and `docker-compose.production.yml`. It uses `release-please` for releases.
- `orval.config.ts` and the `scripts/contracts/` generators (AsyncAPI types, error codes, module registry) suggest an API client and types are generated from specifications.
- The i18n tooling is inferred from `scripts/audit/unused-locale-keys/`.

## Main areas

| Area | Evidence | Role |
|---|---|---|
| `src/` | `modules/`, `infrastructure/` | Application code, organised into modules plus shared infrastructure. |
| `tests/` | `tests/unit/`, `tests/support/` (`stub.ts`, `fixtures.ts`, `wire-modules.ts`) | Unit tests with shared stubs, fixtures and module wiring. A mutation-testing area is implied by `tests/unit/scripts/mutation/ci/waves.spec.ts`. |
| `cypress.config.ts`, `scripts/e2e/` | `run-shards.ts`, `viewports.ts` | End-to-end testing with Cypress, sharded and run across viewports. |
| `scripts/lighthouse/` | `evaluate.ts` | Lighthouse performance evaluation. |
| `scripts/contracts/` | `generate-*.ts` | Code generators for contracts. |
| `scripts/ci/` | `check-workflows.mts`, `licence-check.ts`, `unpushed.ts`, `known-until.ts` | CI helper checks. |
| `scripts/audit/` | `RULES.md`, plus a `SKILL.md` per audit | A suite of audits, each defined as a "skill" (see below). |
| `scripts/cli.ts` | — | Probably a single entry point for the repo's scripts. |

### Audit suite

`scripts/audit/` has one folder per audit. The folder names are:

- accessibility-manual
- cast-honesty
- code-shape
- comments
- css-invasive
- ddd-drift
- design-manual
- silent-failures
- spec-drift
- spec-gaps
- suite-bloat
- test-honesty
- ui-guidelines
- unused-locale-keys

Each has a `SKILL.md`, which suggests the audits are written for AI agents to run. Some also have scanning or report scripts. `check-clean.ts` and `run-check-clean.ts` look like a gate that checks the audits come back clean.

### Quality tooling

The config files at the root are `eslint.config.ts`, `knip.config.ts` (for finding unused code) and `orval.config.ts`. `package.json` holds the scripts.

## Where to start reading

1. `README.md`, then `INSTALL.md` for setup.
2. `ARCHITECTURE.md` for the structure of the system.
3. `CLAUDE.md` and `CONTRIBUTING.md` for conventions and how to work in the repo. `SECURITY.md` covers security policy.
4. `package.json` for the available scripts. Then `scripts/cli.ts` for how they are exposed.
5. `src/modules/` and `src/infrastructure/utils/logger.ts`. `logger.ts` is one of the most connected files in the graph.
6. `tests/support/` to see how tests are built. `stub.ts` and `wire-modules.ts` are used widely.
7. `scripts/audit/RULES.md` before you change code that the audits cover.

## Most-connected files

- `tests/unit/scripts/mutation/ci/waves.spec.ts` (38 connections)
- `tests/support/stub.ts` (35)
- `src/infrastructure/utils/logger.ts` (27)
- `scripts/lighthouse/evaluate.ts` (25)
- `cypress.config.ts` (21)

---
generated_at: 2026-12-29T06:21:10.641897+00:00
model: claude-code:claude-sonnet-5-5
---

# Repository Overview

This is a TypeScript front-end web application with a large tooling layer for code generation, auditing, CI checks and testing. The evidence for this is thin in places, and the notes below say where.

## What it appears to be

- **Browser app.** `index.html` is the entry point. `cypress.config.ts` points to browser end-to-end tests.
- **Generated API client.** `orval.config.ts` generates a client from an API spec. A test helper, `tests/support/unit/orval-fixture-schema.ts`, is used by 58 files.
- **Modules.** Application code lives in `src/modules/*`. One example is `src/modules/account/index.ts`, which 34 files depend on. Shared infrastructure sits in `src/infrastructure/`, for example `utils/logger.ts`, which 61 files import.
- **Deployment.** `docker-compose.yml` and `docker-compose.production.yml` define local and production containers. `release-please-config.json` points to automated release management.

## Main areas

| Area | What it holds |
|---|---|
| `src/` | Application code: domain modules in `src/modules/` and shared infrastructure in `src/infrastructure/`. |
| `tests/` | Unit and end-to-end tests plus shared support code. The most-connected files are `support/unit/wire-modules.ts` (119 files), `support/unit/fixtures.ts`, `support/stub.ts`, `support/e2e/steps.ts` and `support/e2e/harness.ts`. |
| `scripts/contracts/` | Generators for AsyncAPI types, error codes and a module registry. |
| `scripts/ci/` | CI checks: workflow validation, licence check, unpushed-work check and a "known-until" check. |
| `scripts/audit/` | A suite of code-audit "skills", each with a `SKILL.md`. Topics include accessibility, cast honesty, code shape, comments, CSS, DDD drift, design, silent failures, spec drift and gaps, test honesty, UI guidelines and unused locale keys. Some have TypeScript scanners and reports. `RULES.md` and `check-clean.ts` coordinate them. |
| `scripts/cli.ts` | A project CLI entry point. |
| Tooling config | `eslint.config.ts`, `knip.config.ts` (dead-code detection), `orval.config.ts`, `cypress.config.ts` and `package.json`. |

Mutation-testing orchestration is also present, for example `tests/unit/scripts/mutation/ci/waves.spec.ts`, which connects to 40 files.

## How the pieces relate

1. `scripts/contracts/*` and Orval generate types, error codes, the module registry and the API client from specs. `src/` and the tests consume these.
2. Tests build modules through shared wiring and fixtures: `wire-modules.ts`, `fixtures.ts`, `stub.ts` and `fake-session.ts`.
3. `scripts/ci/*` and `scripts/audit/*` enforce quality gates on the code and the tests.

## Where to start reading

1. `README.md` for the overview, then `INSTALL.md` for setup.
2. `ARCHITECTURE.md` for the intended structure and module boundaries.
3. `CLAUDE.md` and `CONTRIBUTING.md` for working conventions. `SECURITY.md` covers security policy.
4. `package.json` for the available scripts and commands.
5. `src/modules/account/index.ts` and `src/infrastructure/utils/logger.ts` as examples of a module and of shared infrastructure.
6. `tests/support/unit/wire-modules.ts` and `tests/support/e2e/harness.ts` to see how tests are assembled.
7. `scripts/audit/RULES.md` and the individual `SKILL.md` files for the audit tooling.

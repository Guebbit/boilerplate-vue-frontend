---
source: tests/unit/scripts/e2e/registered-tasks.spec.ts
generated_at: 2026-12-19T06:44:02.155119+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/registered-tasks.spec.ts

## Purpose
A Vitest spec, run in the `node` environment, that loads the real `cypress.config.ts` and runs its `e2e.setupNodeEvents`. It checks which Cypress task names a run actually registers. In particular, it shows that a module's `src/modules/<name>/tests/e2e/tasks.ts` is found the way Cypress will find it. The header notes that this runs under Vite's loader, not Cypress's own, so the E2E journeys remain the final check.

## Key elements
- `SetupNodeEvents`: a type for the slice of `setupNodeEvents` the spec calls, `(on, config) => Promise<unknown>`.
- `registeredTaskNames()`: dynamically imports `cypress.config.ts` from an absolute path built with `pathToFileURL(path.resolve(...))`.
  - It throws a `TypeError` if `e2e.setupNodeEvents` isn't a function.
  - It calls `setupNodeEvents` with a stub `on` and a stub config: `env: { liveProfile: false }`, `expose: {}`, `specPattern: '**/*.cy.ts'`.
  - The stub `on` collects `Object.keys(handler)` whenever the event is `'task'`.
  - It resolves to the collected names.
- Test "always has the shared tasks": the names must include `adminApi`, `forgetAdminTokens` and `readScenarioFile`.
- Test "has the payments module's task exactly when that module ships a tasks file": `postPaymentWebhook` must be registered if and only if the payments module's `tests/e2e/tasks.ts` file exists under `src/modules/`, checked with `existsSync`.

## Relationships
This file has no graph neighbors and no static imports from the repo. At runtime it loads the repo-root Cypress config through a dynamic import and checks the filesystem for the payments module's tasks file.

## Notes
- The config is imported dynamically on purpose. A static import would pull the Cypress config into the vitest TypeScript project and cause error TS6307.
- The config path and the `existsSync` path are relative to the process working directory, so the tests assume Vitest runs from the repo root.
- The stub config only has the keys the setup reads. If `setupNodeEvents` starts reading other config keys, the stub may need to grow.

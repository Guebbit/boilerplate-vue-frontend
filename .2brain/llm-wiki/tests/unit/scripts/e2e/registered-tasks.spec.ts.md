---
source: tests/unit/scripts/e2e/registered-tasks.spec.ts
generated_at: 2026-12-14T12:34:50.362260+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/registered-tasks.spec.ts

## Purpose
A Vitest spec that loads the real Cypress config, runs its `e2e.setupNodeEvents`, and checks which Cypress task names get registered. It proves that a module's `src/modules/<name>/tests/e2e/tasks.ts` is discovered the way Cypress will discover it. The file notes that it runs under Vite's loader, not Cypress's own, so the E2E journeys remain the final check.

## Key elements
- `// @vitest-environment node`: runs the spec in the Node environment, not a DOM one.
- `SetupNodeEvents` (type): the slice of `setupNodeEvents` the spec calls, `(on, config) => Promise<unknown>`.
- `registeredTaskNames()`: dynamically imports `cypress.config.ts` from an absolute path (`pathToFileURL(path.resolve(...))`).
  - It throws a `TypeError` if `e2e.setupNodeEvents` is not a function.
  - Otherwise it calls `setupNodeEvents` with a stub `on` and a stub config: `env: { liveProfile: false }`, `expose: {}`, `specPattern: '**/*.cy.ts'`.
  - The stub `on` collects `Object.keys(handler)` whenever `event === 'task'`.
  - It resolves to the collected names.
- Test "always has the shared tasks": the names must include `adminApi`, `forgetAdminTokens` and `readScenarioFile`.
- Test "has the payments module's task exactly when that module ships a tasks file": `postPaymentWebhook` must be registered if and only if the payments module's `tests/e2e/tasks.ts` file exists under `src/modules/payments/` (checked with `existsSync`).

## Relationships
No graph neighbors. The spec reads the Cypress config at runtime through a dynamic import and checks the filesystem for a module tasks file. Neither is a static dependency.

## Notes
- The config is imported dynamically on purpose. A static import would pull the Cypress config into the vitest TypeScript project and cause TS6307.
- `existsSync` uses a relative path, and `path.resolve` resolves against the current working directory. Both assume vitest runs from the repo root.
- The stub config contains only the keys the setup is known to read. If `setupNodeEvents` starts reading other config values, the stub needs updating.

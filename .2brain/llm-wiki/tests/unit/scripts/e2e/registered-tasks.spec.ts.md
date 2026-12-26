---
source: tests/unit/scripts/e2e/registered-tasks.spec.ts
source_sha256: 3c2b1a7493651c89fbec0adc845ea6d8f2e56245c23158f9bfc341c833ca8cba
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:59:22.190611+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/registered-tasks.spec.ts

## Purpose
A Vitest spec, run in the Node environment, that checks which Cypress task names a real run registers. It loads the repo's actual Cypress config and executes its `e2e.setupNodeEvents`. This shows that a module's `tests/e2e/tasks.ts` file is discovered the way Cypress would discover it. The file notes that it runs under Vite's loader rather than Cypress's own, so the journeys remain the final check.

## Key elements
- `SetupNodeEvents` (type): the slice of `setupNodeEvents` the spec calls, `(on, config) => Promise<unknown>`.
- `registeredTaskNames()`: dynamically imports `cypress.config.ts` from an absolute path resolved against the working directory.
  - It throws a `TypeError` if `e2e.setupNodeEvents` isn't a function.
  - It calls `setupNodeEvents` with a stub `on` and a stub config (`env: { liveProfile: false }`, `expose: {}`, `specPattern: '**/*.cy.ts'`).
  - The stub `on` collects the keys of the handler object passed to `on('task', …)`.
  - It resolves to the collected task names.
- Test "always has the shared tasks": the names must include `adminApi`, `forgetAdminTokens` and `readScenarioFile`.
- Test "has the payments module's task exactly when that module ships a tasks file": `postPaymentWebhook` must be registered if and only if the payments module's `tests/e2e/tasks.ts` exists (checked with `existsSync`).

## Relationships
The graph lists no neighbors, and the spec has no static imports from the repo. At runtime it only loads the Cypress config by a computed path and checks the filesystem for a module's tasks file.

## Notes
- The Cypress config is loaded with a computed dynamic `import()` instead of a static one. A static import would pull the config into the vitest TypeScript project (error TS6307).
- Paths are relative to the process working directory (`path.resolve('cypress.config.ts')`, `existsSync('src/…')`), so the tests assume they run from the repo root.
- The stub config only carries the keys the setup reads. If `setupNodeEvents` starts reading other config keys, the stub may need updating.

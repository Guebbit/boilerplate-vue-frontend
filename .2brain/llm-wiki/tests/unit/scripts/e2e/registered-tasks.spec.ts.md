---
source: tests/unit/scripts/e2e/registered-tasks.spec.ts
source_sha256: 3c2b1a7493651c89fbec0adc845ea6d8f2e56245c23158f9bfc341c833ca8cba
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:18:49.408041+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/registered-tasks.spec.ts

## Purpose
A Vitest unit spec (run in the `node` environment) that loads the real `cypress.config.ts`, runs its `e2e.setupNodeEvents`, and checks which Cypress task names actually get registered. It proves that a module's `src/modules/<name>/tests/e2e/tasks.ts` is discovered the way Cypress will discover it. The file notes that it runs under Vite's loader, not Cypress's own, so the E2E journeys remain the final check.

## Key elements
- `SetupNodeEvents` (type): the slice of `setupNodeEvents` the spec calls, `(on, config) => Promise<unknown>`.
- `registeredTaskNames()`: dynamically imports `cypress.config.ts` from a computed absolute path via `pathToFileURL(path.resolve(...))`. It throws a `TypeError` if `e2e.setupNodeEvents` is not a function. Otherwise it calls `setupNodeEvents` with a stub `on` and a stub config, and resolves with the collected names. The stub `on` records `Object.keys(handler)` only for `'task'` events. The stub config is `{ env: { liveProfile: false }, expose: {}, specPattern: '**/*.cy.ts' }`.
- Test `always has the shared tasks`: expects the names to include `adminApi`, `forgetAdminTokens` and `readScenarioFile`.
- Test `has the payments module's task exactly when that module ships a tasks file`: expects `postPaymentWebhook` to be registered if and only if the payments module's tasks file exists (checked with `existsSync` on a hard-coded relative path under `src/modules/payments/tests/e2e/`).

## Relationships
This file has no graph neighbors. It does not statically import any project file. At runtime it loads the repo-root Cypress config dynamically and probes the filesystem for the payments module's tasks file.

## Notes
- The config is imported dynamically on purpose. A static import would pull `cypress.config.ts` into the vitest TypeScript project and cause error TS6307.
- Paths are resolved relative to the current working directory, so the spec assumes it runs from the repo root.
- The stub config contains only the keys the setup reads. If `setupNodeEvents` starts reading other config keys, the stub needs updating.
- The payments assertion tracks the file's existence rather than hard-coding an expectation, so it passes whether or not the module ships a tasks file.

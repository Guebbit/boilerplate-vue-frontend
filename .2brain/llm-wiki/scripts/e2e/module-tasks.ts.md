---
source: scripts/e2e/module-tasks.ts
source_sha256: 11831781f4f82144e79dafab12ffe5403c9896aecbb638a127ea706fa087093d
context_sha256: cb8ef5b05387184973b72c4dd6275d2cdc1f125955b22f018d83434083600de0
generated_at: 2026-12-24T23:26:01.539373+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs one adds `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks, and `cypress.config.ts` never names them. The file is free of Cypress imports, so the unit suite can test it without a browser.

## Key elements
- **`E2eTasks`** (type): a record of task name to function. Each function receives the single argument passed to `cy.task`. It is declared with method-form syntax so that tasks with typed parameters are assignable (bivariant parameter checking) and Cypress' `Task` type accepts the set.
- **`TASKS_FILE`** (private constant): the path of the tasks file inside a module, relative to the module's folder (`tests/e2e/tasks.ts`).
- **`loadTasks(file)`** (private): dynamically imports a tasks file by absolute path and returns its `e2eTasks` export. It throws if that export is missing or not an object.
- **`withModuleTasks(shared, modulesRoot = 'src/modules')`** (exported): reads each folder under `modulesRoot`, keeps those that contain a tasks file, loads them all, and returns a promise of `shared` plus every module's tasks. It throws if a task name is declared twice (shared vs. module, or module vs. module). The error names both owners.

## Relationships
- `cypress.config.ts` is the consumer. It passes its shared tasks to `withModuleTasks` and does not list module tasks itself.
- `tests/unit/scripts/e2e/module-tasks.spec.ts` is the unit test for this file. It is possible because the file does not depend on Cypress.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is related through the dependency graph. The file content shows no direct interaction.

## Notes
- The import path is computed at run time, so no tsconfig follows the import. This keeps module task files out of the unit-test project.
- The code the tasks execute belongs in the module's `tests/node/`, not under `e2e/`, so the unit suite can cover it.
- Duplicate detection is deliberate. Cypress only warns about a repeated task name and lets the last registration win, so this function fails the run instead.
- `readdirSync(modulesRoot)` is not guarded. A missing `modulesRoot` throws. A module without a tasks file is skipped without error.
- Further documentation is in `docs/reference/tests.md`.

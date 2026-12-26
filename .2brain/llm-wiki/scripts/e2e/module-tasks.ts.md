---
source: scripts/e2e/module-tasks.ts
source_sha256: 11831781f4f82144e79dafab12ffe5403c9896aecbb638a127ea706fa087093d
context_sha256: cb8ef5b05387184973b72c4dd6275d2cdc1f125955b22f018d83434083600de0
generated_at: 2026-12-24T23:15:46.065183+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute, so `cypress.config.ts` doesn't have to name them. A module that needs a task writes a `tests/e2e/tasks.ts` file inside its own folder under `src/modules/<name>/` and exports `e2eTasks`. Deleting the module removes its tasks too. The file has no Cypress dependency, so unit tests can exercise it without a browser.

## Key elements
- **`E2eTasks`** (type): a record of task name to function. Each function receives the single argument passed to `cy.task`. The type is written in method form so that bivariant parameter checking lets tasks with typed parameters fit `unknown`. That in turn lets Cypress' own `Task` type accept the set.
- **`withModuleTasks(shared, modulesRoot = 'src/modules')`**: reads each folder under `modulesRoot` and keeps those containing the module-relative tasks file. It loads each file and returns a promise of `shared` plus every module's tasks.
- **`loadTasks(file)`** (internal): dynamically imports a tasks file by absolute path. It throws if the file has no `e2eTasks` object.
- **`TASKS_FILE`** (internal): the constant `'tests/e2e/tasks.ts'`, the location of the tasks file relative to a module's folder.

## Relationships
- `cypress.config.ts` is the consumer. It supplies the shared tasks and gets the merged set back, with no module-specific task names.
- `tests/unit/scripts/e2e/module-tasks.spec.ts` is the unit spec that tests this file.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is listed as a graph neighbor. The file content shows no direct interaction with it.

## Notes
- Duplicate task names throw an error that names both owners (the shared tasks or a file path). Cypress itself only warns and lets the last registration win, so this makes the run fail instead.
- Each module's tasks file is loaded from a computed path. No tsconfig follows the import, so the file stays out of the unit-test project.
- The code that the tasks run belongs in the module's `tests/node/`, outside `e2e/`, so the unit suite can pin it.
- `readdirSync(modulesRoot)` is not guarded, so a missing `modulesRoot` throws.
- Docs: `docs/reference/tests.md`.

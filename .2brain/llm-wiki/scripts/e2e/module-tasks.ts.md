---
source: scripts/e2e/module-tasks.ts
generated_at: 2026-12-14T09:36:06.145626+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs a task writes `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks too, so `cypress.config.ts` never names them. The file has no Cypress dependency, so the unit suite can test it without a browser.

## Key elements
- `E2eTasks` (type): a record of task name to function taking one `unknown` argument (the value passed to `cy.task`). It is declared with method-form bivariance so tasks with typed parameters fit and Cypress' own `Task` type accepts the set.
- `TASKS_FILE` (private const): `tests/e2e/tasks.ts`, the path of the tasks file relative to a module's folder.
- `loadTasks(file)` (private): dynamically `import`s a tasks file by absolute path and returns its `e2eTasks`. It throws if `e2eTasks` is not a non-null object.
- `withModuleTasks(shared, modulesRoot = 'src/modules')` (exported): reads each folder under `modulesRoot`, keeps those that contain the tasks file, loads them all, and returns `shared` plus every module's tasks as one merged object. It throws if a task name is declared twice, and the error names the two sources (the shared tasks or a file path).

## Relationships
- `cypress.config.ts`: the consumer. It passes in the shared tasks and gets back the full set, so it lists no module tasks itself.
- `tests/unit/scripts/e2e/module-tasks.spec.ts`: the unit test for this file.

## Notes
- Cypress only warns when a task name is registered twice and lets the last one win. The duplicate check here turns that into a hard error.
- The import path is computed at run time, so no tsconfig follows it and the tasks files stay out of the unit project.
- The code the tasks run lives in each module's `tests/node/`, outside `e2e/`, so the unit suite can cover it.
- `readdirSync(modulesRoot)` is not guarded, so a missing `modulesRoot` throws. Entries without a tasks file are skipped.
- See `docs/reference/tests.md` for the wider conventions.

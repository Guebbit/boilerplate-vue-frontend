---
source: scripts/e2e/module-tasks.ts
generated_at: 2026-12-14T07:48:27.203386+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute, at run time. A module that needs a task writes `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks too, so `cypress.config.ts` never has to name them. The file has no Cypress dependency, so the unit suite can test it without a browser.

## Key elements
- `E2eTasks`: type for a set of Cypress tasks, a record of name to function taking one `unknown` argument (the one `cy.task` was called with). It is declared with method syntax so that bivariant parameter checking lets tasks with typed parameters fit, and so that Cypress' own `Task` type accepts the set.
- `TASKS_FILE` (private): the path `tests/e2e/tasks.ts`, relative to a module folder.
- `loadTasks(file)` (private): dynamically imports a tasks file by absolute path and returns its `e2eTasks` export. It throws if `e2eTasks` is not a non-null object.
- `withModuleTasks(shared, modulesRoot = 'src/modules')`: the main export.
  - It lists the folders under `modulesRoot` and keeps those that contain a tasks file.
  - It loads each tasks file and returns `shared` plus every module's tasks as one merged object.
  - It throws if a task name is declared twice, whether between the shared tasks and a module or between two modules. The message names both owners.

## Relationships
- `cypress.config.ts`: the neighbor that consumes it. Module tasks are found here, so the config does not list them.
- `tests/unit/scripts/e2e/module-tasks.spec.ts`: the unit test for this file.
- The code that module tasks run lives in each module's `tests/node/`, outside `e2e/`, so the unit suite can test it.

## Notes
- Duplicate names are an error here because Cypress only warns about a repeated task name and lets the last registration win.
- The import path is computed, so no tsconfig follows it. This keeps module tasks files out of the unit TypeScript project.
- `readdirSync(modulesRoot)` is not guarded, so a missing `modulesRoot` throws.
- Every entry under `modulesRoot` is checked for a tasks file. Modules without one are skipped silently.
- A tasks file that exists but lacks a valid `e2eTasks` export fails the whole run.

---
source: scripts/e2e/module-tasks.ts
generated_at: 2026-12-15T05:15:26.905332+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs a task writes `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks, and `cypress.config.ts` never names them. The file has no Cypress dependency, so the unit suite can test it without a browser. The code the tasks run lives in each module's `tests/node/`, outside `e2e/`, so unit tests can pin it too.

## Key elements
- `E2eTasks` (type): a record of task name to function taking one `unknown` argument, which is whatever `cy.task` was called with. It is written in method form so that tasks with typed parameters still fit (bivariant parameter checking) and Cypress' own `Task` type accepts the set.
- `withModuleTasks(shared, modulesRoot = 'src/modules')`: the only export besides the type.
  - It reads each folder in `modulesRoot` and keeps those that contain a `tests/e2e/tasks.ts` file inside the module.
  - It loads each file and merges the results into a copy of `shared`.
  - It returns a `Promise<E2eTasks>`.
  - It throws if a task name is declared twice, naming the two owners (the shared tasks or a file path).
- `loadTasks(file)` (internal): dynamically imports one tasks file by absolute path. It throws if the file has no `e2eTasks` object.
- `TASKS_FILE` (internal): the constant `tests/e2e/tasks.ts`, the path of the tasks file relative to a module's folder.

## Relationships
- `cypress.config.ts` is the consumer. It passes the shared tasks to `withModuleTasks` and gets back the full set, so it needs no per-module task names.
- `tests/unit/scripts/e2e/module-tasks.spec.ts` is the unit test for this file.

## Notes
- Duplicate task names are an error here because Cypress only warns about them and lets the last registration win.
- The import path is computed, so no tsconfig follows it and the tasks files stay out of the unit-test project.
- Modules without a tasks file are skipped silently. A tasks file that exists but lacks an `e2eTasks` export fails the run.
- `readdirSync(modulesRoot)` is not guarded. A missing `modulesRoot` throws.
- Every entry in `modulesRoot` is checked, and a non-directory entry is skipped because the joined path will not exist.
- The task functions inside each module's `e2eTasks` are not validated beyond the object check.
- See `docs/reference/tests.md`.

---
source: scripts/e2e/module-tasks.ts
generated_at: 2026-12-19T04:24:15.717119+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute. A module that needs a task writes a tasks file at `src/modules/<name>/tests/e2e/tasks.ts` and exports `e2eTasks`. Deleting the module removes its tasks, and `cypress.config.ts` doesn't name any of them. The file doesn't import Cypress, so the unit suite can test it without a browser.

## Key elements
- **`E2eTasks`** (type): `Record<string, fn>`, where each task receives the single argument passed to `cy.task`. It's declared with method syntax so that tasks with typed parameters are assignable (bivariant parameter checking). Cypress' own `Task` type also accepts the set.
- **`withModuleTasks(shared, modulesRoot = 'src/modules')`**: the only export besides the type.
  - Reads each folder under `modulesRoot` and keeps those that contain the module-relative tasks file.
  - Loads each file and returns a promise of `shared` plus all module tasks merged into one object.
  - Throws if a task name is declared twice (shared vs. module, or module vs. module). The message names both owners.
- **`loadTasks`** (private): dynamically imports a file by absolute path. It throws if the file has no `e2eTasks` object.
- **`TASKS_FILE`** (private): the constant `tests/e2e/tasks.ts`, the path of the tasks file relative to each module folder (not a file in this repository's `scripts/`).

## Relationships
- `cypress.config.ts` is the consumer. It passes the shared tasks in, so it never has to list module tasks by name.
- `tests/unit/scripts/e2e/module-tasks.spec.ts` is the unit test for this file.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked in the graph. Nothing in this file shows how the two are related.

## Notes
- Duplicate names are rejected on purpose. Cypress only warns when a task name is registered twice and lets the last one win, so this check turns that into a hard failure.
- The import path is computed, so no tsconfig follows it. This keeps module task files out of the unit-test TypeScript project.
- The code that tasks run lives in each module's `tests/node/`, outside `e2e/`, so the unit suite can pin it.
- `readdirSync(modulesRoot)` is not guarded. A missing `modulesRoot` throws.
- Every entry in `modulesRoot` is checked, and only those with a tasks file are used.
- Further reference: `docs/reference/tests.md`.

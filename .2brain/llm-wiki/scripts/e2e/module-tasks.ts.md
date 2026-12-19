---
source: scripts/e2e/module-tasks.ts
generated_at: 2026-12-19T06:02:36.966642+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/module-tasks.ts

## Purpose
Discovers and merges the Node-side Cypress tasks that individual modules contribute, so `cypress.config.ts` doesn't have to list them. A module that needs a task adds a tasks file under its own folder in `src/modules/<name>/` and exports `e2eTasks`. Removing the module removes its tasks. The file has no Cypress dependency, so unit tests can exercise it without a browser.

## Key elements
- `E2eTasks`: type for a set of tasks, `Record<string, (argument: unknown) => unknown>`. It is declared with method-form syntax so that tasks with typed parameters are assignable (bivariant parameter checking) and Cypress' own `Task` type accepts the set.
- `withModuleTasks(shared, modulesRoot = 'src/modules')`: the main export. It scans each folder under `modulesRoot` for the module's tasks file, loads every file found, and returns a promise of `shared` plus all module tasks merged into one object.
- `loadTasks(file)` (internal): dynamically imports one tasks file by absolute path and returns its `e2eTasks` export. It throws if that export is missing or isn't an object.
- `TASKS_FILE` (internal): the relative location of the tasks file inside a module (`tests/e2e/tasks.ts`).

## Relationships
- `cypress.config.ts`: the consumer. The header says the config names no module tasks, so it passes only its shared tasks through `withModuleTasks`.
- `tests/unit/scripts/e2e/module-tasks.spec.ts`: the unit spec that exercises this file. The file's purity from Cypress exists to make that possible.
- `tests/unit/scripts/mutation/ci/waves.spec.ts`: listed as a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- Duplicate task names throw an error naming both sources, with shared tasks reported as "the shared tasks". Cypress itself only warns and lets the last registration win.
- The import path is computed, so no tsconfig follows it and the tasks file stays out of the unit-test project. The code those tasks run belongs in the module's `tests/node/`, outside `e2e/`, so unit tests can cover it.
- Module folders without a tasks file are skipped silently. `readdirSync(modulesRoot)` is not guarded, so a missing `modulesRoot` throws.
- Further documentation is referenced at `docs/reference/tests.md`.

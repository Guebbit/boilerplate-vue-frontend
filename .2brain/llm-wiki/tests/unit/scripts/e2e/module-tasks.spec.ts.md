---
source: tests/unit/scripts/e2e/module-tasks.spec.ts
source_sha256: d58fe2990bd33f4acaefb31e7a517fa6949cb52b1699806974fe2f422e0d9e22
context_sha256: 7998f1336907ace96846c547f1938281dce086d9ed21479bc3ef6c9c740737c8
generated_at: 2026-12-14T09:18:25.920527+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/module-tasks.spec.ts

## Purpose
Unit tests for `withModuleTasks` from `scripts/e2e/module-tasks.ts`, which gathers the Cypress tasks each module declares in its own tasks file and merges them with a shared task set. It runs in the Vitest `node` environment and uses real temporary directories rather than mocks.

## Key elements
- `writeTasks(module, source)`: test helper that writes `<root>/<module>/tests/e2e/tasks.ts` with the given source and returns the file path.
- `beforeEach` / `afterEach`: create a fresh temp directory (`mkdtempSync` under the OS tmpdir, prefixed `module-tasks-`) as `root` and delete it after each test.
- Test cases for `withModuleTasks(shared, root)`:
  - Merges a module's `e2eTasks` onto the shared tasks. The result has both keys, and the shared task function is the same reference.
  - Resolves to the shared set unchanged when a module folder has no tasks file.
  - Rejects when two modules declare the same task name. The error names both files: `Cypress task "twice" is declared twice: <first>, <second>`.
  - Rejects when a module redeclares a shared task name. The error reads `... is declared twice: the shared tasks, <file>`.
  - Rejects when a tasks file does not export `e2eTasks`. The error reads `<file> must export e2eTasks, an object of task functions`.

## Relationships
- Tests `scripts/e2e/module-tasks.ts`, importing `withModuleTasks` from it. The function returns a promise and takes the shared tasks plus a root directory to scan.

## Notes
- Duplicate-name errors list files in the order of the test's own assertions (`alpha` before `beta`).
- Tests return promises (`.then` / `rejects`) rather than using `async`/`await`.

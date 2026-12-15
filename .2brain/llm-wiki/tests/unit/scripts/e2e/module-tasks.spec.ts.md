---
source: tests/unit/scripts/e2e/module-tasks.spec.ts
source_sha256: d58fe2990bd33f4acaefb31e7a517fa6949cb52b1699806974fe2f422e0d9e22
context_sha256: 7998f1336907ace96846c547f1938281dce086d9ed21479bc3ef6c9c740737c8
generated_at: 2026-12-14T12:34:27.001211+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/module-tasks.spec.ts

## Purpose
Unit tests for `withModuleTasks` from `scripts/e2e/module-tasks.ts`. That function collects the Cypress tasks each module declares in its own folder and merges them onto a shared task set. The spec checks the merge result and the errors raised for invalid or conflicting task files.

## Key elements
- `writeTasks(module, source)`: test helper. It writes `<root>/<module>/tests/e2e/tasks.ts` inside a temp directory with the given source and returns the file path.
- `beforeEach` / `afterEach`: create a fresh temp directory (`mkdtempSync` under `tmpdir()`, prefix `module-tasks-`) as `root` and remove it after each test.
- Test cases in `describe('withModuleTasks')`:
  - Merges a module's `e2eTasks` onto the shared tasks. The result has both keys, and the shared function is the same reference (`toBe`).
  - Returns the shared set unchanged (`toEqual`) when a module folder has no tasks file.
  - Rejects when two modules declare the same task name. The error is `Cypress task "twice" is declared twice: <first>, <second>`.
  - Rejects when a module redeclares a shared task name. The error is `... is declared twice: the shared tasks, <file>`.
  - Rejects when a tasks file does not export `e2eTasks`. The error is `<file> must export e2eTasks, an object of task functions`.

## Relationships
- Imports and exercises `withModuleTasks(shared, root)` from `scripts/e2e/module-tasks.ts`. The function takes the shared tasks and a root directory to scan, and returns a promise.
- The tests pass a temp directory as `root`, so no real module folders are scanned.

## Notes
- The file uses `// @vitest-environment node` because it needs real filesystem access.
- Tests return their promises instead of using `async`/`await`. The error cases use `expect(...).rejects.toThrow`.
- The spec checks `Object.keys(tasks).toSorted()`, so it does not depend on key order.
- Duplicate-name errors list file paths in the order the first and second declarations are encountered. The test expects `alpha`'s file before `beta`'s.

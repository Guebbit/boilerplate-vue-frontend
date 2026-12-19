---
source: scripts/audit/design-manual/scripts/capture-scope.ts
source_sha256: 49f90c9ba0802289e3194d14d4dc2c3f614b02972902c8c4dd75bd954894254f
context_sha256: f6026369f8654e77fdc31a9fc0352610ee0c4f001b09c77fc09d28bb719f1477
generated_at: 2026-12-19T04:21:10.403005+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-scope.ts

## Purpose
Turns the scope a user typed for the design-manual capture into the list of accessibility-sweep specs to run. The capture reuses the existing module a11y sweeps, which already hold each route, role and `prepare` step, so a scope only selects which specs run. The file is pure: file-existence and changed-file data are passed in, so tests can stub both.

## Key elements
- `SHELL_SPEC` – the shell's own sweep, `tests/e2e/specs/a11y.cy.ts`.
- `SHARED_PREFIXES` – `src/app/`, `src/ui/` and `src/styles/`. A `--diff` change under any of them widens the scope to everything.
- `ScopeInput` – the inputs: `scope`, the `modules` that have a sweep, an `exists(file)` predicate, and optional `changedFiles`.
- `ScopeResult` – `specs` (repo-relative paths, in stable order) and `widened` (true when a `--diff` hit a shared path).
- `specsOfModule(module, exists)` – returns the module's `a11y.cy.ts` sweep, plus its `actions.cy.ts` when that file exists. For `shell` it uses `tests/e2e/specs`. Otherwise it uses `src/modules/<module>/tests/e2e`.
- `scopeToSpecs(input)` – resolves a scope to a `ScopeResult`:
  - empty: the shell plus every module.
  - `--diff`: everything (widened) if a shared prefix changed. Otherwise the modules touched under `src/modules/` that have a sweep.
  - `shell` or a module name: that one.
  - a path containing `/`: the owning module, or `shell` if the owner resolves to `shell`.

## Relationships
- Imports `moduleOfSpec` from `capture-matrix.ts`. It maps changed files and path scopes to their owning module.
- `capture.ts` is a neighbor in the graph. It is presumably the consumer that supplies the real file system and git data and runs the returned specs.
- `tests/unit/scripts/audit/capture-scope.spec.ts` is the unit test. It can drive `scopeToSpecs` with stubbed `exists` and `changedFiles`.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked in the graph. The file itself shows no direct interaction with it.

## Notes
- `scopeToSpecs` throws `RangeError` in two cases. One is an unrecognized scope, which is not a module, `shell`, a path or `--diff`. The other is a `--diff` that touches no module with a sweep.
- A `--diff` that only touches non-module files outside the shared prefixes throws rather than returning an empty list.
- A bare word that is not a known module is rejected. Only values containing `/` are treated as paths.
- `actions.cy.ts` is optional per module. It is included only when `exists` reports it.

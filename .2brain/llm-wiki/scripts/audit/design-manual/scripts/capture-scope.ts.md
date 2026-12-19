---
source: scripts/audit/design-manual/scripts/capture-scope.ts
source_sha256: 49f90c9ba0802289e3194d14d4dc2c3f614b02972902c8c4dd75bd954894254f
context_sha256: f6026369f8654e77fdc31a9fc0352610ee0c4f001b09c77fc09d28bb719f1477
generated_at: 2026-12-19T05:59:04.655826+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-scope.ts

## Purpose
Turns the scope argument a person typed for the design-manual capture into the list of accessibility-sweep spec files to run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope only selects which specs run. The file is pure: file-system and git information are passed in, so tests can stub both.

## Key elements
- `SHELL_SPEC`: the shell's own sweep, `tests/e2e/specs/a11y.cy.ts`.
- `SHARED_PREFIXES`: `src/app/`, `src/ui/` and `src/styles/`. A change under any of them makes `--diff` widen to the whole app.
- `ScopeInput`: the input shape.
  - `scope`: the argument string.
  - `modules`: the modules that have a sweep.
  - `exists`: a file-existence check.
  - `changedFiles?`: the files the working tree touches.
- `ScopeResult`: `{ specs, widened }`. `specs` are repo-relative paths in a stable order. `widened` is true when a `--diff` hit a shared path.
- `specsOfModule(module, exists)`: returns the module's `a11y.cy.ts` sweep. It adds `actions.cy.ts` from the same folder only if that file exists. `shell` maps to `tests/e2e/specs` and `SHELL_SPEC`. Other modules map to `src/modules/<module>/tests/e2e`.
- `scopeToSpecs(input)`: resolves the scope in this order:
  - Empty: the shell plus every module.
  - `--diff`:
    - If a shared prefix is touched, it runs everything with `widened: true`.
    - Otherwise it runs the de-duplicated modules owning changed `src/modules/` files, limited to modules that have a sweep.
  - `shell` or a module name: that one.
  - A path containing `/`: the owning module, or `shell` if the owner resolves to `shell`.
  - Anything else throws.

## Relationships
- Imports `moduleOfSpec` from `capture-matrix.ts` to map a file path to its owning module.
- `capture.ts` is a graph neighbor of this file. Its use of `scopeToSpecs` is not visible here.
- `tests/unit/scripts/audit/capture-scope.spec.ts` is the unit spec for this file. That is the purpose the "stand in for both" design serves.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also a graph neighbor. No interaction is visible in this file.

## Notes
- It throws `RangeError` in two cases: a scope that matches nothing, and a `--diff` that touches no module with a sweep.
- The shared-prefix check runs before the module filter. A change that touches both shared and module files therefore always widens.
- `--diff` only considers changed files under `src/modules/`. Changes elsewhere, such as `tests/e2e/specs`, don't select the shell.
- Module-name matching takes precedence over path handling. A path scope must contain `/`.

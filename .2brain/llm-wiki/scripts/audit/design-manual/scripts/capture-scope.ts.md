---
source: scripts/audit/design-manual/scripts/capture-scope.ts
source_sha256: 49f90c9ba0802289e3194d14d4dc2c3f614b02972902c8c4dd75bd954894254f
context_sha256: 4450f57d374bdaf26930cbd61130a582be7def5d9bdcb424b4fc95af1739c03d
generated_at: 2026-12-14T09:26:51.272096+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-scope.ts

## Purpose
Turns the scope a person typed (an argument for the design-manual capture) into the list of Cypress accessibility-sweep specs to run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope is only a choice of which specs to run. The file is pure: the file system (`exists`) and git (`changedFiles`) are passed in, so tests can stand in for both.

## Key elements
- `SHELL_SPEC` — path of the shell's own sweep, `tests/e2e/specs/a11y.cy.ts`, which sits outside every module.
- `SHARED_PREFIXES` — `src/app/`, `src/ui/`, `src/styles/`. A `--diff` change under any of these widens the scope to the whole app.
- `ScopeInput` — input shape: `scope`, `modules` (modules that have a sweep), `exists` predicate, and optional `changedFiles`.
- `ScopeResult` — `{ specs, widened }`: repo-relative spec paths in stable order, and whether a `--diff` scope widened to everything.
- `specsOfModule(module, exists)` — returns a module's `a11y.cy.ts` sweep, plus `actions.cy.ts` in the same folder if it exists. `shell` maps to `tests/e2e/specs` and `SHELL_SPEC`; other modules map to `src/modules/<module>/tests/e2e`.
- `scopeToSpecs(input)` — resolves the scope:
  - empty: the shell and every module;
  - `shell` or a module name: that one;
  - a path: the module that owns it, or the shell if the path resolves to `shell`. The scope must contain `/`;
  - `--diff`: modules touched under `src/modules/`, or everything (with `widened: true`) if a shared prefix is touched.

## Relationships
- Imports `moduleOfSpec` from `capture-matrix.ts` to map a path (a typed path scope or a changed `src/modules/...` file) to its owning module name.
- `capture.ts` is a neighbor that uses this resolver to decide which specs to run.
- `tests/unit/scripts/audit/capture-scope.spec.ts` covers it. The injected `exists` and `changedFiles` make it testable without a file system or git.

## Notes
- Throws `RangeError` when `--diff` touches no module with a sweep, or when the scope is not a module, `shell`, a path or `--diff`.
- Changed files under `src/modules/` are kept only if their module is in `modules`. They are de-duplicated with a `Set`.
- Path scopes need a `/`. A bare word that is not `shell` or a known module is rejected.
- A `--diff` that touches only non-module, non-shared files (and no `src/modules/` files) throws rather than falling back to everything.

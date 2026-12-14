---
source: scripts/audit/design-manual/scripts/capture-scope.ts
source_sha256: 49f90c9ba0802289e3194d14d4dc2c3f614b02972902c8c4dd75bd954894254f
context_sha256: 4450f57d374bdaf26930cbd61130a582be7def5d9bdcb424b4fc95af1739c03d
generated_at: 2026-12-14T07:38:59.903833+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-scope.ts

## Purpose
Turns the scope a user typed (empty, `shell`, a module name, a path, or `--diff`) into the list of Cypress accessibility-sweep specs the design-manual capture should run. The capture reuses the existing module a11y sweeps, which already hold every route, role and `prepare` step, so a scope is only a selection of those specs. The file is pure: the file-system check and the list of changed files are passed in.

## Key elements
- `SHELL_SPEC` — the shell's own sweep, `tests/e2e/specs/a11y.cy.ts`.
- `SHARED_PREFIXES` — `src/app/`, `src/ui/`, `src/styles/`; a `--diff` change under any of these widens the scope to the whole app.
- `ScopeInput` — input shape: `scope`, `modules`, `exists(file)`, and optional `changedFiles`.
- `ScopeResult` — `specs` (repo-relative, stable order) and `widened` (true when `--diff` hit a shared path).
- `specsOfModule(module, exists)` — returns a module's `a11y.cy.ts` sweep plus its `actions.cy.ts` if that file exists. `shell` maps to `tests/e2e/specs`, other modules to `src/modules/<name>/tests/e2e`.
- `scopeToSpecs(input)` — resolves a scope to a `ScopeResult`:
  - empty: the shell and every module.
  - `--diff`: everything (`widened: true`) if any changed file is under a shared prefix. Otherwise only the modules touched under `src/modules/` that have a sweep.
  - `shell` or a module name: that one.
  - a path (contains `/`): the module that owns it, or the shell if it resolves to `shell`.

## Relationships
- Imports `moduleOfSpec` from `capture-matrix.ts` to work out which module a path or changed file belongs to.
- Its sibling `capture.ts` is the capture script in the same folder, so it is the likely consumer of `scopeToSpecs`. This is not visible in this file.
- `tests/unit/scripts/audit/capture-scope.spec.ts` is the unit spec. Because the file system and git are injected, it can pass stand-ins for `exists` and `changedFiles`.

## Notes
- Throws `RangeError` when the scope matches nothing, or when `--diff` touches no module that has a sweep.
- A changed file under `src/modules/` for a module not in `modules` is silently ignored in `--diff`.
- A bare token that is not `shell` or a known module is not treated as a path, because a path must contain `/`. It throws.
- A path that resolves to neither a known module nor `shell` throws.

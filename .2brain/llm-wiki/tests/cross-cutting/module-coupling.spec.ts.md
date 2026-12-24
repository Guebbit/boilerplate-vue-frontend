---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-24T23:23:49.649888+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that enforces a module's `@api` calls stay within its declared coupling (`dependsOn`). ESLint boundary rules already stop a module importing a sibling's source (`@/modules/<x>`), but nothing prevented one module calling another module's backend operation through `@api`. This test closes that gap by using the generated operation-to-module map (derived from `openapi.yaml` `x-module` stamps).

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: resolve `src` and `src/modules` relative to the spec file.
- `listFiles(directory)`: recursively collects `.ts` and `.vue` files, skipping any path under a `tests` folder (so a module's own specs aren't counted as callers).
- `clauseNames(clause)`: parses one `{ … }` import clause into names, dropping `type` prefixes and `as` aliases.
- `moduleNames()`: the folder names directly under `src/modules`.
- `apiImportsOf(file)`: regex-extracts all names a file imports from `"@api"` (including `import type`).
- `backendModulesCalledBy(moduleName)`: for each name imported from `@api`, looks it up in `OPERATION_MODULES`. It collects the owning module when that owner differs from the caller. Names missing from the map (types, models, enums) are ignored, since only generated functions are operations.
- Tests:
  - `finds modules to check`: a canary asserting at least one module exists, so an empty sweep can't pass silently.
  - `flags a call to an undeclared backend module`: for each module, compares called owners to `moduleDependsOn[moduleName]`. It expects no violations. Messages read `<module> calls <owner>'s contract operations, undeclared in dependsOn`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the per-module allowed-dependency list that the test checks against.
- `tests/unit/scripts/mutation/ci/waves.spec.ts`: a graph neighbor. The file shows no direct interaction with it.

## Notes
- `OPERATION_MODULES` comes from the generated `contracts/rest.generated/operation-modules.ts`, which is not edited by hand.
- Detection is textual: only named imports from the literal specifier `@api` (single or double quotes) are seen. Default or namespace imports, and imports via other paths, are not matched.
- A module's own calls (owner equals the module) are never violations.
- If `moduleDependsOn[moduleName]` is undefined, `new Set(undefined)` is empty, so every cross-module call from that module is flagged.

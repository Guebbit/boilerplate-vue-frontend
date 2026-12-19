---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-19T04:34:41.496292+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that checks each module under `src/modules` only calls backend modules declared in its `dependsOn` coupling. ESLint boundary rules already stop a module importing a sibling's source (`@/modules/<x>`). They don't catch a module calling another module's backend operation through `@api`. This spec closes that gap using a generated `operation-modules` map (`OPERATION_MODULES`), which is generated from the `x-module` stamps in `openapi.yaml`.

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: paths to `src` and `src/modules`, resolved relative to this file.
- `listFiles(directory)`: recursively lists `.ts` and `.vue` files. It skips any path containing a `tests` directory segment, so a module's own specs are not counted as callers.
- `clauseNames(clause)`: parses the names in one `{ … }` import clause. It drops `type` prefixes and `as` aliases.
- `moduleNames()`: the folder names directly under `src/modules`.
- `apiImportsOf(file)`: uses a regex to collect every name imported from `"@api"` or `'@api'` in one file. It handles `import type` as well.
- `backendModulesCalledBy(moduleName)`: looks up each imported name in `OPERATION_MODULES` and returns the set of owning modules, excluding the module itself. Names missing from the map, such as types, models and enums, are ignored. Only generated functions are in the map.
- Tests:
  - `finds modules to check`: a canary asserting at least one module exists, so an empty sweep can't pass silently.
  - `flags a call to an undeclared backend module`: for each module, compares the called owners with `moduleDependsOn[moduleName]`. It expects no violations, and each violation is reported as `<module> calls <owner>'s contract operations, undeclared in dependsOn`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared coupling per module that this spec enforces.
- `tests/unit/scripts/mutation/ci/waves.spec.ts`: no direct interaction is visible in this file.

## Notes
- Detection is regex-based and only matches named imports in the form `import { … } from "@api"`. Default or namespace imports, and imports that don't go through the `@api` barrel, are not seen.
- If `moduleDependsOn[moduleName]` is undefined, `new Set(undefined)` is an empty set. That module is then allowed no cross-module calls.

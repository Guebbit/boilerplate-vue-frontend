---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-24T23:44:55.009258+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that enforces module coupling at the backend-contract level. The ESLint boundary rules already stop a module from importing a sibling's source (`@/modules/<x>`). They don't stop it from calling another module's backend operation through `@api`. This spec reads the generated `OPERATION_MODULES` map, which comes from the `x-module` stamps in the OpenAPI contract. It then flags any module that calls an operation owned by a module it neither is nor has declared in `dependsOn`.

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: resolve `src/` and `src/modules/` relative to this file.
- `listFiles(directory)`: recursively collects `.ts` and `.vue` files and skips any path inside a folder named `tests`. A module's own specs therefore don't count as callers.
- `clauseNames(clause)`: parses the names in a `{ … }` import clause, dropping `type` prefixes and `as` aliases.
- `moduleNames()`: lists the folder names under `src/modules`.
- `apiImportsOf(file)`: uses a regex to find `import { … } from "@api"` statements, including `import type`, and returns the imported names.
- `backendModulesCalledBy(moduleName)`: maps each `@api` import through `OPERATION_MODULES` and returns the set of owning modules, excluding the module itself. Names not in the map (types, models, enums) are ignored, because only generated functions are operations.
- Tests:
  - "finds modules to check" is a canary asserting at least one module exists.
  - "actually finds cross-module calls…" is a second canary asserting that at least one cross-module call exists across all modules. It guards against the sweep passing vacuously if the regex, the import path or the module matching breaks.
  - "flags a call to an undeclared backend module" builds a violation string for every called owner missing from `moduleDependsOn[moduleName]`. It expects an empty list.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared coupling that the calls are checked against.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbors. This file shows no direct interaction with either of them.

## Notes
- Only named imports from the literal `@api` specifier are detected. The regex wouldn't match other import forms such as default or namespace imports.
- A module missing from `moduleDependsOn` would make `new Set(moduleDependsOn[moduleName])` build from `undefined`, giving an empty allowed set, so every cross-module call by that module is flagged.

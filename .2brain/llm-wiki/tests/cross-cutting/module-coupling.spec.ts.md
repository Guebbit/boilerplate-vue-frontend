---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-14T11:38:41.607917+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that enforces module coupling at the backend-operation level. `dependsOn` and the ESLint boundary rules already stop a module importing a sibling's source (`@/modules/<x>`). This spec closes the remaining gap: a module calling another module's backend operation through `@api`. It reads the generated `OPERATION_MODULES` map (derived from `openapi.yaml`'s `x-module` stamps) and flags calls to modules the caller neither is nor has declared.

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: resolve `src` and `src/modules` relative to this file.
- `listFiles(directory)`: recursively collects `.ts` and `.vue` files. It skips any path containing a `tests` directory segment (built from `path.sep`), so a module's own specs don't count as callers.
- `clauseNames(clause)`: parses the names in a `{ … }` import clause, dropping `type` prefixes and `as` aliases.
- `moduleNames()`: lists the folder names under `src/modules`.
- `apiImportsOf(file)`: uses a regex to extract every name imported from `"@api"` or `'@api'` in a file. It handles `import type` too.
- `backendModulesCalledBy(moduleName)`: looks up each imported name in `OPERATION_MODULES` and returns the set of owning modules other than the module itself. Names missing from the map, such as types and enums, are ignored. Only generated functions are in the map.
- Tests, under the `describe` "a module calls only the backend modules its coupling declares":
  - `finds modules to check`: a canary that at least one module exists.
  - `actually finds cross-module calls to check against dependsOn`: a second canary that the total number of cross-module calls found is above zero. It stops the sweep passing vacuously if the regex, the map path or the module matching breaks.
  - `flags a call to an undeclared backend module`: for each module, compares the called owners against `moduleDependsOn[moduleName]`. It expects an empty violation list, with messages like `X calls Y's contract operations, undeclared in dependsOn`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the per-module declared dependencies the calls are checked against.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts`: a module spec under a `tests` folder. This sweep excludes such files from its scan, which matches the note that specs importing `@api` are exercising the contract.

## Notes
- Detection is static and regex-based. It matches only named imports from `@api` in the form `import { … } from "@api"`. Namespace or default imports, and re-exports, would not be seen.
- An operation counts as a call because it is imported, not because it is invoked.
- The `tests` exclusion uses `path.sep`, so it works with either path separator.
- The generated `contracts/rest.generated/operation-modules.ts` is imported directly for `OPERATION_MODULES`.

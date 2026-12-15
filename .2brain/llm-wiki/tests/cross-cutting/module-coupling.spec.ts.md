---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-15T05:24:11.528335+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that checks each module under `src/modules/` only calls backend operations (via `@api`) belonging to itself or to modules listed in its `dependsOn`. ESLint boundary rules already stop a module importing a sibling's source. This test covers the other gap: calling a sibling's backend operation directly through the generated REST client.

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: resolve `src` and `src/modules` relative to this file.
- `listFiles(directory)`: recursively collects `.ts` and `.vue` files. It skips any path containing a `tests` directory segment, so a module's own specs are not counted as callers.
- `clauseNames(clause)`: parses the names in one `{ … }` import clause. It drops `type` prefixes and `as` aliases.
- `moduleNames()`: lists the folder names under `src/modules`.
- `apiImportsOf(file)`: uses a regex to extract every name imported from `"@api"` or `'@api'` (including `import type`).
- `backendModulesCalledBy(moduleName)`: looks up each imported name in `OPERATION_MODULES` and returns the set of owning modules other than `moduleName`. Names not in the map, such as models and enums, are ignored. Only generated functions are mapped.
- Tests:
  - `finds modules to check` is a canary that asserts at least one module exists.
  - `flags a call to an undeclared backend module` builds a violation message for each called module that is not in `moduleDependsOn[moduleName]`. It expects the violation list to be empty.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared coupling used as the allow-list.

## Notes
- `OPERATION_MODULES` is imported from a generated operation-to-module map. That map is the source of truth for which module owns each operation.
- Detection is textual. It only matches named imports of the form `import { … } from '@api'`, so namespace or default imports, re-exports and dynamic imports are not seen.
- `moduleDependsOn[moduleName]` is passed straight to `new Set(...)`. A module with no manifest entry would be handled by whatever `Set` does with `undefined`, which is an empty set. That means every cross-module call from it is flagged.
- The exclusion applies to any path segment named `tests` inside a module.

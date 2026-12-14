---
source: tests/cross-cutting/module-coupling.spec.ts
generated_at: 2026-12-14T08:40:20.612965+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-coupling.spec.ts

## Purpose
A Vitest sweep that enforces a module's `@api` calls stay within its declared coupling (`dependsOn`). ESLint boundary rules already block reaching into a sibling module's source (`@/modules/<x>`), but not calling another module's backend operation through `@api`. This test closes that gap using the generated `OPERATION_MODULES` map, which comes from `openapi.yaml`'s `x-module` stamps.

## Key elements
- `SOURCE_ROOT` / `MODULES_ROOT`: resolve `src` and `src/modules` relative to the test file.
- `listFiles(directory)`: recursively lists `.ts` and `.vue` files, skipping anything under a `tests` folder.
- `clauseNames(clause)`: parses a `{ … }` import clause into names, dropping `type` prefixes and `as` aliases.
- `moduleNames()`: folder names under `src/modules`.
- `apiImportsOf(file)`: regex-extracts names imported from `"@api"` (single- or double-quoted, optional `import type`).
- `backendModulesCalledBy(moduleName)`: for each file in the module, looks each `@api` import up in `OPERATION_MODULES` and collects owning modules other than itself.
- Tests:
  - `finds modules to check`: canary that at least one module exists, so an empty sweep means "no modules" rather than a broken sweep.
  - `flags a call to an undeclared backend module`: for each module, any called owner not in `moduleDependsOn[moduleName]` produces a violation string; the expected list is empty.

## Relationships
- Imports `moduleDependsOn` from `scripts/module-manifest.ts` as the source of each module's allowed dependencies.

## Notes
- `OPERATION_MODULES` is imported from a generated file under `contracts/rest.generated/`. Only generated functions appear in it; `@api` type exports (models, enums) are not in the map and are ignored.
- Module specs (files under a `tests` folder) are deliberately not counted as callers, since importing `@api` in a spec exercises the contract rather than runtime cross-domain coupling.
- Detection is regex-based on `import { … } from "@api"` statements only; other import forms aren't scanned.
- A module calling its own operations is never a violation.

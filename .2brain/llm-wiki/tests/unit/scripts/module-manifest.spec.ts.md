---
source: tests/unit/scripts/module-manifest.spec.ts
generated_at: 2026-12-19T04:46:04.558463+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Unit tests for `scripts/module-manifest.ts`, which loads each module's tier and `dependsOn` from its per-module manifest file and walks the dependency graph for cycles. Loader refusals are exercised against a scratch `src/modules` tree. The cycle check is exercised against fixture graphs. The real module tree is asserted in a separate module-groups cross-cutting spec, and `eslint.config.ts` walks its graph at lint time.

## Key elements
- **`root` / `addModule(name, yaml?)`**: the scratch root and a helper that creates a module folder. It writes the module's manifest file only when `yaml` is given.
- **`beforeEach` / `afterEach`**: create a fresh temp directory (`mkdtempSync` under `os.tmpdir()`) for each case, then delete it.
- **`describe('loadModuleManifest')`** checks that:
  - It reads the tier and `dependsOn`. Modules with no `dependsOn` are left out of `edges`.
  - Free-form tags are accepted beside the tier tag. A non-string tag yields the problem `Module "cart" has a "tags" that is not a list of strings.`, and that module is left out of `tiers`.
  - `tier:empty` is accepted.
  - A module folder with no manifest file yields the problem `Module "cart" has no module.yaml.`
  - The `it.each` cases report the same "exactly one tier tag" problem for an unknown tier, no tier tag, no `tags` at all, and two tier tags. In each case `tiers` stays empty.
- **`describe('assertAcyclicModuleEdges')`** checks that:
  - The real `moduleDependsOn` graph passes.
  - Direct and longer cycles throw `dependsOn has a cycle`.
  - A value that names no FE folder is allowed (a backend-only module, e.g. `account: ['addresses']`).
  - A diamond (a shared dependency) is not a cycle.

## Relationships
Imports `assertAcyclicModuleEdges`, `loadModuleManifest` and `moduleDependsOn` from `scripts/module-manifest.ts`, and tests them directly. `loadModuleManifest` returns `{ tiers, edges, problems }`. The "passes the real graph" test depends on the production `moduleDependsOn` export.

## Notes
- Valid tiers, as named in the error message, are `tier:empty`, `tier:core` and `tier:shop`.
- The loader reports problems in a `problems` array and does not throw. Only the cycle check throws.
- The real-tree assertions are not in this file. They live in the module-groups cross-cutting spec.

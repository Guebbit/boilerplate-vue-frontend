---
source: tests/unit/scripts/module-manifest.spec.ts
generated_at: 2026-12-14T09:23:28.302929+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/module-manifest.spec.ts

## Purpose
Vitest unit spec for `scripts/module-manifest.ts`, which loads each module's tier and `dependsOn` and walks the dependency graph. It uses a scratch `src/modules` tree to exercise the loader's refusals, and fixture graphs to exercise the cycle check. The real module tree is asserted elsewhere (the module-groups cross-cutting spec), and `eslint.config.ts` walks its graph at lint time.

## Key elements
- `root` / `addModule(name, yaml?)` — a per-test temp directory (`mkdtempSync` under `os.tmpdir()`, removed in `afterEach`). `addModule` creates a module folder and writes that module's YAML manifest file (named `module.yaml` inside the scratch module folder) only when `yaml` is given.
- `describe('loadModuleManifest')` — covers:
  - Reads `tiers` and `edges` from `tags` and `dependsOn`. Modules without `dependsOn` are left out of `edges`.
  - Free-form tags are accepted beside the tier tag. A non-string tag yields the problem `Module "cart" has a "tags" that is not a list of strings.`
  - `tier:empty` is accepted.
  - A module folder with no manifest file yields the problem `Module "cart" has no module.yaml.`
  - A table (`it.each`) of bad tier setups: an unknown tier, no tier tag, no tags, and two tier tags. Each yields the same "must have exactly one tier tag" problem and leaves the module out of `tiers`.
- `describe('assertAcyclicModuleEdges')` — covers:
  - The real `moduleDependsOn` graph passes.
  - Direct and longer cycles throw `dependsOn has a cycle`.
  - A value that names no FE folder (a backend-only module) is allowed.
  - A diamond dependency is allowed.

## Relationships
Imports `assertAcyclicModuleEdges`, `loadModuleManifest` and `moduleDependsOn` from `scripts/module-manifest.ts`. The loader tests call it with the scratch root and check the `{ tiers, edges, problems }` result. The cycle tests also use the real `moduleDependsOn` export.

## Notes
- The loader reports problems in a `problems` array rather than throwing. The cycle check throws.
- A module with an invalid tier is omitted from `tiers`, and the other modules are still loaded.
- The valid tiers are `empty`, `core` and `shop`.
- The per-module manifest files exist only in the temp scratch tree created by the tests; they are not files in this repository.

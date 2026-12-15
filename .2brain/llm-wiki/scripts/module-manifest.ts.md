---
source: scripts/module-manifest.ts
source_sha256: c2bbd1f7e0da9d916107b46d833c2dc7556126ab2896e7c871fc7c4c8c66bbe6
context_sha256: 2599229362d07f386199678cd1940b08a3e9a4854736780d3c7016fb6d06b82d
generated_at: 2026-12-15T05:16:53.985218+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-manifest.ts

## Purpose
Reads each frontend module's tier and allowed sibling dependencies from a per-module YAML metadata file (`src/modules/<name>/module.yaml`) and exposes them as typed data. Metadata lives beside each module, so deleting a module folder deletes its entry and nothing goes stale. The tier comes from a single `tier:<name>` tag in `tags`. The allowed dependencies come from `dependsOn`. The paired backend keeps the same two fields in its own metadata file.

## Key elements
- `MODULE_TIER_NAMES` / `ModuleTier`: the valid tiers `empty`, `core` and `shop`.
  - `tier:empty` is the bare boilerplate.
  - `core` ships with every deployment.
  - `shop` is the demo domain.
- `ModuleManifest`: the loader's result shape.
  - `folders`: every module folder on disk.
  - `tiers`: tier by module name.
  - `edges`: `dependsOn` by module name.
  - `problems`: one sentence per module whose metadata file is missing or invalid.
- `loadModuleManifest(modulesRoot)`: scans the directories under a given root, in sorted order, and parses each module's YAML metadata file with `yaml`.
  - It never throws on bad files. It records them in `problems` and skips the module.
  - A module that fails validation is left out of `tiers` and `edges`. A module with no `dependsOn` is left out of `edges`.
  - It reports a problem for a missing file, for `tags` that is not a list of strings, and for anything other than exactly one valid `tier:` tag.
- `moduleFolderNames`, `moduleTiers`, `moduleDependsOn`, `moduleManifestProblems`: the manifest of this checkout's real `src/modules`, loaded once when the module is imported. The root is resolved relative to `scripts/`.
- `assertAcyclicModuleEdges(edges)`: runs a depth-first cycle check over a `dependsOn` graph. On the first cycle it throws an `Error` that names the path, for example `a -> b -> a`.

## Relationships
- `eslint.config.ts` reads the manifest for module coupling rules and for the rule that core may not import shop. `assertAcyclicModuleEdges` covers a gap there: the lint block only checks a module's own imports against its own list, so mutual edges would otherwise pass.
- `scripts/module-registry.ts` is a graph neighbour. The file header says "the scripts" read this manifest, but no interaction is visible in this file.
- The cross-cutting specs (`module-groups`, `module-coupling`, `module-map`, `journey-headers`, `route-name-coupling`) are listed as consumers. The header says the module-groups spec fails when `problems` is non-empty.
- `tests/unit/scripts/module-manifest.spec.ts` tests the loader. `loadModuleManifest` takes its root as a parameter so tests can point it at a scratch tree. Likewise `assertAcyclicModuleEdges` takes a fixture graph.

## Notes
- `dependsOn` values are backend module names. A value may name a module with no FE folder, such as `addresses` or `audit-logs`, because `account` folds those screens into itself. Keys are always real FE module folders.
- A module calling its own backend counterpart needs no `dependsOn` entry.
- Non-tier tags are free-form, but a non-string tag item is reported as a problem.
- The real manifest is built at import time, so importing this file reads the filesystem.
- The reason for each edge lives on the module's docs page (`docs/modules/<module>.md`, "Its neighbourhood"), not in the YAML.

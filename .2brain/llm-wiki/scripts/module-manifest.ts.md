---
source: scripts/module-manifest.ts
generated_at: 2026-12-14T07:56:46.682503+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-manifest.ts

## Purpose
Loads each frontend module's tier and allowed sibling dependencies from its `module.yaml` file in `src/modules/<name>/`, so the metadata lives with the module and disappears when the folder is deleted. It exports both a loader (testable against scratch trees) and a pre-loaded manifest for this checkout, plus a cycle check for the dependency graph.

## Key elements
- `MODULE_TIER_NAMES` / `ModuleTier`: the valid tiers: `empty`, `core`, `shop`. A module declares one as a `tier:<name>` entry in its `tags`.
- `ModuleManifest`: the loader's result shape.
  - `folders`: every module folder on disk.
  - `tiers`: tier by module name.
  - `edges`: `dependsOn` by module name.
  - `problems`: one sentence per module with a missing or invalid `module.yaml`.
- `loadModuleManifest(modulesRoot)`: reads every module directory (sorted) under the given root and parses its `module.yaml`. It never throws on a bad file and records the issue in `problems` instead. A module is reported as a problem when:
  - it has no `module.yaml`;
  - its `tags` is not a list of strings;
  - its tags do not carry exactly one valid `tier:` tag.

  Only modules with a valid tier get entries in `tiers` and `edges`. `edges` only holds modules with a non-empty `dependsOn`.
- `moduleFolderNames`, `moduleTiers`, `moduleDependsOn`, `moduleManifestProblems`: module-level exports from running `loadModuleManifest` once against the real `src/modules`, resolved relative to `scripts/`.
- `assertAcyclicModuleEdges(edges)`: depth-first cycle check over a `dependsOn` graph. It throws an `Error` naming the first cycle found (`a -> b -> a`).

## Relationships
- `eslint.config.ts` reads the manifest for the coupling rules and the core-may-not-import-shop rule, per the file header.
- `scripts/module-registry.ts` is a neighbor in the dependency graph. The header names "the scripts" as consumers.
- The cross-cutting specs (`module-groups`, `module-map`, `module-coupling`, `journey-headers`, `route-name-coupling`) are listed as consumers. The header explicitly says `module-groups` fails when `problems` is non-empty.
- `tests/unit/scripts/module-manifest.spec.ts` tests the loader, which takes a root path so it can point at scratch trees, and the cycle check, which takes a fixture graph.

## Notes
- `dependsOn` values are backend module names. A value may have no FE folder (e.g. `addresses`, `audit-logs`), and a module calling its own backend counterpart needs no entry. Keys are always FE module folders.
- Cycle detection exists because the per-module ESLint block only checks a module's own imports against its own list, so mutual edges (`cart -> orders` and `orders -> cart`) would otherwise pass lint.
- `tags` besides `tier:` are free-form, but a non-string item is treated as an error.
- `assertAcyclicModuleEdges` is not called in this file. It is exported for callers to run against `moduleDependsOn`.

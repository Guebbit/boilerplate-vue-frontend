---
source: scripts/module-manifest.ts
generated_at: 2026-12-14T09:44:30.552552+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-manifest.ts

## Purpose
Builds a manifest of every frontend module under `src/modules/<name>/`. For each module it reads the module's own YAML metadata file (`module.yaml` inside that module's folder) and extracts two fields: the `tier:` tag in `tags`, and `dependsOn`. These are the same two fields the paired backend keeps in its own metadata file. Metadata lives with the module folder, so deleting a module deletes its entry. Nothing else needs updating.

## Key elements
- `MODULE_TIER_NAMES` / `ModuleTier`: the valid tiers `empty`, `core` and `shop`. `empty` is bare boilerplate, `core` ships with every deployment, and `shop` is the demo domain.
- `ModuleManifest`: the shape of what the loader returns:
  - `folders`: every module folder on disk.
  - `tiers`: tier by module name.
  - `edges`: `dependsOn` by module name.
  - `problems`: one sentence per module whose per-module YAML file is missing or invalid.
- `loadModuleManifest(modulesRoot)`: scans the subfolders of a `src/modules` tree in sorted order and parses each module's YAML file.
  - It never throws on a bad module. It records a problem and skips that module.
  - It reports a problem when the file is missing, when `tags` is not a list of strings, or when the tags do not carry exactly one valid `tier:` tag.
  - A module with no `dependsOn` is left out of `edges`. A module with a problem is left out of `tiers`.
  - The root is a parameter so tests can point it at a scratch tree.
- `moduleFolderNames`, `moduleTiers`, `moduleDependsOn`, `moduleManifestProblems`: the manifest for this checkout's real `src/modules`, resolved relative to `scripts/` and loaded once at import time.
- `assertAcyclicModuleEdges(edges)`: a DFS that throws `dependsOn has a cycle: a -> b -> a.` on the first cycle it finds.

## Relationships
- `eslint.config.ts` reads the manifest for the module coupling rules and the core-may-not-import-shop rule.
- The cross-cutting specs (`module-groups.spec.ts`, `module-coupling.spec.ts`, `module-map.spec.ts`, `journey-headers.spec.ts`, `route-name-coupling.spec.ts`) read this data. `module-groups.spec.ts` fails when `moduleManifestProblems` is non-empty.
- `tests/unit/scripts/module-manifest.spec.ts` tests the loader and the cycle check.
- `scripts/module-registry.ts` is a graph neighbor. The file content shows no specific interaction with it.

## Notes
- `dependsOn` values are BACKEND module names. A value with no FE folder, such as `addresses` or `audit-logs`, is allowed, because `account` folds address-book screens into itself. A module calling its own backend counterpart needs no entry.
- Cycle checking exists because the ESLint per-module block only checks a module's own imports against its own list. A pair like `cart -> orders` plus `orders -> cart` would otherwise pass lint.
- Free-form (non-`tier:`) tags are informational, but a non-string tag item is treated as a typo and reported as a problem.
- The reason for each dependency edge is documented on `docs/modules/<module>.md` ("Its neighbourhood").

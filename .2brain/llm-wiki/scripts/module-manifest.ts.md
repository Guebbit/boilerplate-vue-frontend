---
source: scripts/module-manifest.ts
source_sha256: c2bbd1f7e0da9d916107b46d833c2dc7556126ab2896e7c871fc7c4c8c66bbe6
context_sha256: 2599229362d07f386199678cd1940b08a3e9a4854736780d3c7016fb6d06b82d
generated_at: 2026-12-24T23:27:06.926552+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/module-manifest.ts

## Purpose
Builds the manifest of frontend modules from each module's metadata file, `src/modules/<name>/module.yaml`. For each module it records the tier (from a single `tier:<name>` tag in `tags`) and the backend modules it may reach (`dependsOn`). Metadata sits beside each module, so deleting a module folder deletes its entry. Nothing here can go stale.

## Key elements
- `MODULE_TIER_NAMES` / `ModuleTier`: the valid tiers, `empty`, `core` and `shop`.
- `ModuleManifest`: the loader's result shape.
  - `folders`: every module folder on disk.
  - `tiers`: tier by module name. Modules without a single valid tier are absent.
  - `edges`: `dependsOn` by module name. Modules with no `dependsOn` are absent.
  - `problems`: one sentence per module whose `module.yaml` is missing or invalid.
- `loadModuleManifest(modulesRoot)`: reads each module folder's `module.yaml`. Folders are sorted. It never throws on a missing or invalid file and records the failure in `problems` instead. These cases are reported and the module is skipped:
  - no `module.yaml`;
  - `tags` that is not a list of strings;
  - zero or more than one `tier:` tag, or an unknown tier name.
- `moduleFolderNames`, `moduleTiers`, `moduleDependsOn`, `moduleManifestProblems`: the manifest of this checkout's real `src/modules`, loaded once at import time.
- `assertAcyclicModuleEdges(edges)`: a DFS check that throws `dependsOn has a cycle: a -> b -> a.` on the first cycle it finds.

## Relationships
- `eslint.config.ts` reads the manifest for the module-coupling rule and the rule that core modules may not import shop modules.
- `scripts/module-registry.ts` is a neighbor in the graph.
- The cross-cutting specs `module-groups.spec.ts`, `module-coupling.spec.ts`, `module-map.spec.ts`, `journey-headers.spec.ts` and `route-name-coupling.spec.ts` consume it. The module-groups spec fails when `problems` is non-empty.
- `tests/unit/scripts/module-manifest.spec.ts` tests the loader against scratch trees, which is why `loadModuleManifest` takes the root as a parameter. It also tests `assertAcyclicModuleEdges` with fixtures.

## Notes
- `dependsOn` holds backend module names. A value may name a module with no FE folder, such as `addresses` or `audit-logs`. A module's own backend counterpart needs no entry.
- Cycle checking exists because ESLint only checks each module's own imports against its own list. A pair like `cart -> orders` and `orders -> cart` would otherwise pass lint.
- Keys of `edges` are module folders by construction. Values are not.
- Non-tier tags are free-form but must be strings.
- The edges' rationale lives in `docs/modules/<module>.md` ("Its neighbourhood") and `docs/understand/strategic-ddd.md` §2.

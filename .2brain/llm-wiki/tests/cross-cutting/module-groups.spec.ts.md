---
source: tests/cross-cutting/module-groups.spec.ts
source_sha256: 3f340335339f9b4c7d6868da6c7c753907215c0eb3dcab6423daf03634b277e7
context_sha256: cdd0d50eb76a4e0476c87db72519f98a7b7f92a9d8767bb9efb753458ea4bf5d
generated_at: 2026-12-14T11:39:05.426010+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-groups.spec.ts

## Purpose
A Vitest spec that enforces every enabled module sits on the `core | shop` axis. The tier comes from the `tier:` tag in each module's own manifest file under `src/modules/<name>/`, which mirrors the backend's tier tag. A module with no manifest, or with tags that don't contain exactly one tier, fails here instead of defaulting silently, so adding a module is a deliberate choice. This is the completeness half of a guarantee. The other half is an ESLint rule (`core-may-not-import-shop`) that reads the same tiers and enforces import direction.

## Key elements
The `describe` block "every module sits on the core | shop axis" has four tests:
- **Valid tier per folder:** asserts `moduleManifestProblems` is an empty array.
- **Every enabled module has a tier:** filters `enabledModules` for names missing from `moduleTiers`. It expects no messages of the form `Module "<name>" has no tier in src/modules/<name>/...`.
- **Folders match registry:** the sorted names from `enabledModules` must equal the sorted `moduleFolderNames`. This checks both directions.
- **Non-empty guard (canary):** `enabledModules` and `moduleTiers` must each have at least one entry. Otherwise an empty registry or a manifest that was never read would pass the other checks by checking nothing.

## Relationships
- Imports `moduleFolderNames`, `moduleTiers` and `moduleManifestProblems` from `scripts/module-manifest.ts`. That script reads the per-module manifests, and this spec only asserts on its output.
- Imports `enabledModules` from `@/modules`, the registry that is compared against the manifest data.

## Notes
- The canary's floor is 1, not the demo's current module count. Deleting a domain therefore doesn't also delete the canary.
- The sort uses `toSorted()`, and `moduleFolderNames` is copied before sorting.

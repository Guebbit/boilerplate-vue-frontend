---
source: tests/cross-cutting/module-groups.spec.ts
source_sha256: 3f340335339f9b4c7d6868da6c7c753907215c0eb3dcab6423daf03634b277e7
context_sha256: cdd0d50eb76a4e0476c87db72519f98a7b7f92a9d8767bb9efb753458ea4bf5d
generated_at: 2026-12-14T08:40:41.836813+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-groups.spec.ts

## Purpose
A Vitest spec that enforces that every enabled frontend module sits on the `core | shop` axis. The tier comes from the `tier:` tag in each module's own manifest file under `src/modules/<name>/`. A module with no manifest, or with tags that don't contain exactly one tier, fails here instead of defaulting silently, so adding a module is a deliberate choice. It is the completeness half of a pair. The other half is an ESLint rule, `core-may-not-import-shop`, which reads the same tiers to enforce import direction.

## Key elements
The file has one `describe` block, "every module sits on the core | shop axis", with four tests:
- **Valid tier per folder:** asserts `moduleManifestProblems` is an empty array, so every module folder has a valid tier.
- **Tier per enabled module:** collects each entry in `enabledModules` that has no entry in `moduleTiers`. It reports each as `Module "<name>" has no tier in src/modules/<name>/module.yaml.` and expects none.
- **Registry and folders match:** compares the sorted `enabledModules` names with the sorted `moduleFolderNames`. This catches a folder with no registry entry and a registry entry with no folder.
- **Non-empty canary:** expects at least 1 enabled module and at least 1 key in `moduleTiers`. This stops the other checks from passing vacuously on an empty registry or when no manifest was read.

## Relationships
- **`scripts/module-manifest.ts`:** the source of `moduleFolderNames`, `moduleTiers` and `moduleManifestProblems`, which the spec imports by relative path. That script reads each module's manifest, and this spec only asserts on its output.
- **`@/modules`:** supplies `enabledModules`, the registry the manifest data is checked against.

## Notes
- The canary's floor is deliberately 1 rather than the demo's current module count, so deleting a domain doesn't also delete the canary.
- Validation of tier tags (exactly one tier) happens in `scripts/module-manifest.ts`. The spec only checks that `moduleManifestProblems` is empty.

---
source: src/modules/admin-key/index.ts
source_sha256: 3b44b7ce3b30ec3e9d9863d450e43471713ac801e8222011d90a21ac55e0a50c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:18:18.952831+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/index.ts

## Purpose
Public barrel for the `admin-key` module. It deliberately exports nothing: no sibling module imports `admin-key`, which only installs a sign-in as a side effect of existing. The file documents this and points to `docs/modules/admin-key.md#what-it-does` for details.

## Key elements
- `export {}`: an empty export that makes the file an ES module without publishing any API.

## Relationships
None. The dependency graph shows no neighbors, and the file has no imports or exports.

## Notes
- Don't look here for the sign-in logic. This file contains none of it, and the module's behavior is described in `docs/modules/admin-key.md`.
- Because nothing is exported, other modules cannot depend on `admin-key` through this barrel.

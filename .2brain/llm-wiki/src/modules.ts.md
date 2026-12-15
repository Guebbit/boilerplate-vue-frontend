---
source: src/modules.ts
source_sha256: be90875d98d223912cb659e8ae57f5afc25c84e8a597c2c678bd2df0576604fe
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:06:10.029596+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules.ts

## Purpose
The registry of which domain modules this build serves. It contains no module names itself: the list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.

## Key elements
- `enabledModules`: re-exported from `./modules.generated`. This is the generated list of enabled modules.

## Relationships
- No graph neighbors are recorded for this file.

## Notes
- Don't hand-edit the list. Change the folders under `src/modules/` and regenerate.
- The list is produced by `scripts/module-registry.ts`, which lists modules alphabetically.
- If removing or adding a module breaks something else, the file's doc comment treats that as real coupling that should stay visible, not something to automate away.
- Order decides the order in which route records are spliced into the tree. The doc comment says vue-router's own ranking makes this irrelevant for distinct paths.

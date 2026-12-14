---
source: src/modules.ts
source_sha256: be90875d98d223912cb659e8ae57f5afc25c84e8a597c2c678bd2df0576604fe
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:18:06.257291+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules.ts

## Purpose
The registry of which domain modules this build serves. It contains no module names itself. The list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.

## Key elements
- `enabledModules`: re-exported from `./modules.generated`. This is the generated list of enabled modules.

## Relationships
- No dependency-graph neighbors are listed for this file.

## Notes
- Do not hand-edit the module list. Change the folders under `src/modules/` and regenerate.
- The generator is `scripts/module-registry.ts`, which lists modules alphabetically.
- The header says that if removing or adding a module breaks something else, that break is real coupling worth seeing, not a chore to automate.
- Order determines the order in which route records are spliced into the tree. vue-router's own ranking makes that order irrelevant for distinct paths.

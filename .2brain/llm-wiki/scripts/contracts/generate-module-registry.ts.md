---
source: scripts/contracts/generate-module-registry.ts
source_sha256: 779ed7d442cff8e9e2a01d27be9231590a5846d713a726b77814c819c54bbb79
context_sha256: 70e5334c245a297eabb47978225521f7c5e3c7ac652351fff7fd9df021335426
generated_at: 2026-12-14T07:42:14.962913+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-module-registry.ts

## Purpose
A small executable script (`#!/usr/bin/env tsx`) behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`, so the registry file doesn't have to be maintained by hand. With `--check`, it reports drift instead of writing.

## Key elements
- `SOURCE_ROOT`: absolute path of this checkout's `src/`. It is resolved two levels up from the script's own location (`scripts/contracts/`) using `import.meta.url`.
- Top-level call to `writeOrCheck(...)`, which does all the work. It is given:
  - the target path `src/modules.ts`;
  - the generated content from `moduleRegistryFor(src/modules)`;
  - the label `'the module folders'`;
  - the regenerate command hint `'npm run regenerate'`.

## Relationships
- `scripts/module-registry.ts`: provides `moduleRegistryFor`, which takes the modules directory and returns the content of the generated file.
- `scripts/contracts/generated-file.ts`: provides `writeOrCheck`. It writes the file, or in check mode compares it with what is on disk. It also presumably handles the `--check` flag, since this script doesn't parse arguments itself.

## Notes
- The `--check` behavior is described only in the header comment. This file does not handle it, so it must live in `writeOrCheck`.
- The hint passed to `writeOrCheck` is `npm run regenerate`, while the header names `npm run gen:module-registry`. This is likely a broader aggregate script, but that is not visible here.
- The path is based on the script's location, not the current working directory, so it works from any directory.

---
source: scripts/contracts/generate-module-registry.ts
source_sha256: 779ed7d442cff8e9e2a01d27be9231590a5846d713a726b77814c819c54bbb79
context_sha256: 70e5334c245a297eabb47978225521f7c5e3c7ac652351fff7fd9df021335426
generated_at: 2026-12-14T09:29:59.551458+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/generate-module-registry.ts

## Purpose
A small `tsx` CLI script behind `npm run gen:module-registry`. It generates `src/modules.ts` from the folders under `src/modules`. With `--check`, it reports drift between the committed file and what would be generated, instead of writing.

## Key elements
- `SOURCE_ROOT`: absolute path to this checkout's `src/`. It is resolved from `import.meta.url`, two levels up from `scripts/contracts/`.
- Top-level `writeOrCheck(...)` call: the script's only action. It runs on import and exports nothing. Its arguments are:
  - target path `src/modules.ts`
  - generated content from `moduleRegistryFor(<SOURCE_ROOT>/modules)`
  - the label `'the module folders'`
  - the regenerate command hint `'npm run regenerate'`

## Relationships
- `scripts/module-registry.ts`: provides `moduleRegistryFor`, which builds the generated file's content from the module folder path.
- `scripts/contracts/generated-file.ts`: provides `writeOrCheck`, which handles writing the file or, in check mode, reporting drift. The `--check` handling itself is not in this file.

## Notes
- The header comment names the script `npm run gen:module-registry`, but the hint passed to `writeOrCheck` is `'npm run regenerate'`. The hint is presumably the command shown to users when drift is found, so the two names may refer to different scripts.
- Paths are derived from the file's own location rather than the working directory, so the script targets the checkout it lives in.

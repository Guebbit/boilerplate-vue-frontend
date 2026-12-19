---
source: scripts/audit/code-shape/scripts/generate-shallow-candidates.ts
source_sha256: 6864df3653c15bddf82df487fbb38988e6f7f10a6c0aa7fe621179ec64dc3ae0
context_sha256: 29a86753e6e683908d5d8fee581256efab546f3cd6f96235a7a292ed33dfcc12
generated_at: 2026-12-19T04:20:43.503767+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/generate-shallow-candidates.ts

## Purpose
A CLI script (`npm run audit:shallow -- --out <dir> [path...]`) that builds a full TypeScript program for the repo, including Vue SFC script blocks, and runs `findShallowCandidates` on it. It writes the result to `<out>/shallow.json` inside the audit run's report folder. It is kept apart from `./shallow-candidates.ts` so that module's unit test can import the counting logic without running this script.

## Key elements
- **`--out` handling**: reads the report folder from `process.argv`. If `--out` is missing, it throws a usage error. Every other argument becomes a scope path.
- **`DEFAULT_SCOPE`**: `src`, `scripts` and `tests/support`, used when no paths are given.
- **`scriptOf(text, file)`**: parses an SFC with `vue/compiler-sfc` and returns a virtual TypeScript source.
  - Script and script-setup blocks stay on their original lines, and every other line is blanked, so line numbers are preserved.
  - A trailing `void [...]` lists every identifier found in the template, so a function used only in the template still counts as used.
- **`virtualFiles`**: a map from each SFC's absolute path with `.ts` appended (the virtual source name) to `scriptOf(...)`, for every `src/**/*.vue`.
- **`readConfig(name)`**: parses a tsconfig into a `ParsedCommandLine`. It is used for `tsconfig.app.json` and `tsconfig.vitest.json`.
- **Custom compiler host**: overrides `readFile`, `fileExists`, `getSourceFile` and `resolveModuleNameLiterals`.
  - Relative `.vue` imports and `@/`-prefixed `.vue` imports resolve to the virtual sources.
  - Everything else resolves through the normal TypeScript resolver.
- **`program`**: one `ts.createProgram` over the app's files, the Vitest project's files and the virtual SFC files.
- **Output**: writes `{ scope, ...report }` as JSON, creating the output directory if needed. It then logs the counts of `smallAndRare`, `passThroughs`, `optionalNeverPassed` and `lazyFiles`, plus the output path.

## Relationships
- Imports `findShallowCandidates` from `./shallow-candidates` and calls it with `(program, ROOT, scope)`. All the analysis lives there.
- The neighbor `tests/unit/scripts/mutation/ci/waves.spec.ts` appears in the graph, but this file does not use or reference it.

## Notes
- The repo root is `process.cwd()`, so the script must be run from the repo root.
- The `@/` alias is hard-coded to `src/` in the module resolver. It does not read tsconfig `paths`.
- Only SFCs under `src/` are virtualized.
- Compiler options come from `tsconfig.app.json` only. The Vitest config contributes only its file list.
- The template identifier scan is a regex over the template text. It is not a real template analysis, so it over-approximates uses.
- The audit writes only under the `--out` folder (RULES.md rules 1 and 4).
- It runs top-level at import time, with no exported API.

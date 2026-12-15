---
source: scripts/audit/code-shape/scripts/generate-shallow-candidates.ts
source_sha256: 6864df3653c15bddf82df487fbb38988e6f7f10a6c0aa7fe621179ec64dc3ae0
context_sha256: a3a4d3d5765914fcb5107142d8357165272454da1d94ad0db90eef6a00e25779
generated_at: 2026-12-14T09:25:35.520983+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/generate-shallow-candidates.ts

## Purpose
CLI entry point (`npm run audit:shallow -- --out <dir> [path...]`) for the `code-shape` audit. It builds a single TypeScript program covering the app, the Vitest project, and every Vue SFC's script block, runs `findShallowCandidates` over it, and writes the result to `<out>/shallow.json`. It is kept separate from the shallow-candidates module so that module's unit test can import the counting logic without running this script.

## Key elements
- `outDirectory` / `scopeArguments`: parse `--out <dir>` (required; throws a usage error if missing) and treat the remaining arguments as repo-relative scope prefixes.
- `DEFAULT_SCOPE`: `src`, `scripts`, `tests/support`, used when no paths are given.
- `scriptOf(text, file)`: turns an SFC into a virtual TypeScript source. Script and script-setup blocks stay at their original line numbers, all other lines are blanked, and a trailing `void [...]` lists every identifier found in the template. A function used only in the template therefore still counts as used.
- `virtualFiles`: map of each SFC's absolute path plus a `.ts` suffix (a virtual source) to the `scriptOf` output for every `src/**/*.vue`.
- `readConfig(name)`: parses a tsconfig into compiler options and its file list. It is used for `tsconfig.app.json` (`app`) and `tsconfig.vitest.json` (`tests`).
- Custom compiler host: `readFile`, `fileExists` and `getSourceFile` serve the virtual SFC sources. `resolveModuleNameLiterals` maps relative `.vue` imports and `@/`-prefixed `.vue` imports (resolved under `src/`) to the virtual source and resolves everything else normally.
- `program`: a `ts.createProgram` over the union of app files, test files and virtual files, using the app's compiler options.
- Output: writes `{ scope, ...report }` as pretty JSON, creating the output directory if needed. It logs counts for `smallAndRare`, `passThroughs`, `optionalNeverPassed` and `lazyFiles`, plus the output path.

## Relationships
- Imports `findShallowCandidates` from `shallow-candidates.ts` (same folder) and calls it with `(program, ROOT, scope)`. That module does the actual candidate detection, and this file only supplies the program and writes out the report.

## Notes
- It runs from the repo root (`process.cwd()`) and writes only to the `--out` folder, per `scripts/audit/RULES.md` rules 1 and 4.
- Only `.vue` files under `src/` are virtualised. Their imports must end in `.vue` and resolve to a known virtual file to be redirected.
- Template identifiers are collected with a regex, so they are an over-approximation. Any matching word counts as one use.
- All top-level code runs on import, so the module is not meant to be imported.

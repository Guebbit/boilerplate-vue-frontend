---
source: scripts/audit/code-shape/scripts/generate-shallow-candidates.ts
source_sha256: 6864df3653c15bddf82df487fbb38988e6f7f10a6c0aa7fe621179ec64dc3ae0
context_sha256: a3a4d3d5765914fcb5107142d8357165272454da1d94ad0db90eef6a00e25779
generated_at: 2026-12-14T07:37:50.332972+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/generate-shallow-candidates.ts

## Purpose
A `tsx` CLI entry point for the `code-shape` audit. It builds one TypeScript program covering the app, the Vitest project and every Vue SFC, runs `findShallowCandidates` on it, and writes the result to `<out>/shallow.json`. Run it with `npm run audit:shallow -- --out <dir> [path...]`. It is kept separate from `shallow-candidates.ts` so that file's unit test can import the counting logic without triggering this script's side effects.

## Key elements
- **`ROOT`**: `process.cwd()`. The script assumes it is run from the repo root.
- **`DEFAULT_SCOPE`**: `['src', 'scripts', 'tests/support']`, used when no path arguments are given.
- **`--out` parsing** (`outIndex`, `outDirectory`, `scopeArguments`): `--out <dir>` is required, and the script throws a usage error without it. All other arguments after the script name are treated as repo-relative scope prefixes.
- **`OUTPUT`**: `<outDirectory>/shallow.json`, resolved against `ROOT`.
- **`scriptOf(text, file)`**: turns an SFC into a virtual TypeScript source.
  - Script and script-setup blocks stay on their original lines, and every other line is blanked, so line numbers are preserved.
  - A trailing `void [...]` lists every identifier found in the template. A function used only in the template therefore still counts as used.
- **`virtualFiles`**: a map from each SFC's absolute path with `.ts` appended to the `scriptOf` output, built for every `src/**/*.vue`.
- **`readConfig(name)`**: reads a tsconfig and returns the parsed command line (options plus file list).
- **`app` / `tests`**: the parsed app and Vitest tsconfig files.
- **Custom compiler host**: `readFile`, `fileExists` and `getSourceFile` are overridden to serve the virtual sources. `resolveModuleNameLiterals` maps relative and `@/`-prefixed `.vue` imports to the virtual source and resolves everything else normally.
- **`program`**: a single `ts.createProgram` over the app files, the test files and the virtual SFC files, using the app's compiler options.
- **Output**: writes `{ scope, ...report }` as pretty JSON, creating the output directory if needed. It logs counts for `smallAndRare`, `passThroughs`, `optionalNeverPassed` and `lazyFiles`, plus the relative output path.

## Relationships
- Imports `findShallowCandidates` from `./shallow-candidates` (`scripts/audit/code-shape/scripts/shallow-candidates.ts`) and calls it with `(program, ROOT, scope)`. All the detection logic lives there. This file only prepares the program and writes the report.
- Also uses the `vue/compiler-sfc` and `typescript` packages to parse SFCs and build the program.

## Notes
- Only SFCs under `src/**/*.vue` get virtual sources. `.vue` files elsewhere are not handled.
- A `.vue` import resolves to its virtual source only if that source exists in `virtualFiles`.
- Template identifiers are matched with a regex over the template text, not parsed. Any word-like token counts as a use, including HTML words and string content, so template uses are over-approximated.
- The program uses the app's compiler options, even for the Vitest files.
- The script runs top to bottom at import time, so it cannot be imported for testing.

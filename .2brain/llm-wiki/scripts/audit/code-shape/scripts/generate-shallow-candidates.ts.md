---
source: scripts/audit/code-shape/scripts/generate-shallow-candidates.ts
source_sha256: 6864df3653c15bddf82df487fbb38988e6f7f10a6c0aa7fe621179ec64dc3ae0
context_sha256: 29a86753e6e683908d5d8fee581256efab546f3cd6f96235a7a292ed33dfcc12
generated_at: 2026-12-19T05:58:39.570024+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/generate-shallow-candidates.ts

## Purpose
Executable `tsx` script (`npm run audit:shallow -- --out <dir> [path...]`) that runs the `code-shape` audit's shallow-candidate analysis and writes the result to `<out>/shallow.json`. It builds one TypeScript program covering the app, the Vitest project, and every `.vue` file's script block, then hands it to `findShallowCandidates`. It is kept apart from `shallow-candidates.ts` so that file's unit test can import the counting logic without running this script.

## Key elements
- **`ROOT`** – `process.cwd()`. The audit must run from the repo root.
- **`DEFAULT_SCOPE`** – `src`, `scripts`, `tests/support`. Used when no path arguments are given.
- **`--out` handling** – `--out <dir>` is required. The script throws a usage error without it. All other arguments are treated as repo-relative scope prefixes.
- **`scriptOf(text, file)`** – Turns an SFC into a virtual TypeScript source:
  - Script and script-setup blocks stay on their original line numbers, and every other line is blanked.
  - A trailing `void [...]` lists every identifier found in the template, so a name used only in the template still counts as one use.
- **`virtualFiles`** – Map from each SFC's absolute path with `.ts` appended (a virtual source file name) to the `scriptOf` output, built from `src/**/*.vue`.
- **`readConfig(name)`** – Parses a tsconfig. Two are loaded: `tsconfig.app.json` (`app`) and `tsconfig.vitest.json` (`tests`).
- **Custom compiler host** – Overrides `readFile`, `fileExists`, `getSourceFile` and `resolveModuleNameLiterals`. These serve the virtual sources and resolve relative and `@/`-prefixed `.vue` imports to the matching virtual source. Everything else resolves normally.
- **`program`** – `ts.createProgram` over the app files, the test files and the virtual SFC files, using the app's compiler options.
- **Output** – Writes `{ scope, ...report }` as pretty JSON to `<out>/shallow.json`, creating the directory if needed. It logs the counts of `smallAndRare`, `passThroughs`, `optionalNeverPassed` and `lazyFiles`.

## Relationships
- Imports `findShallowCandidates` from `./shallow-candidates` and passes it the program, `ROOT` and the scope. That module holds the actual analysis.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. The file content shows no direct interaction with it.

## Notes
- It runs at import time, with top-level side effects: argument parsing, program construction and a file write. Import `shallow-candidates.ts` instead when you need the logic.
- The script writes only under the `--out` folder, per the comments citing `scripts/audit/RULES.md` rules 1 and 4.
- Only `.vue` files under `src` are virtualized (`src/**/*.vue`), whatever the scope arguments say.
- Template identifier detection is a regex over the raw template text. It is approximate and over-counts, because any word-like token counts as a use.

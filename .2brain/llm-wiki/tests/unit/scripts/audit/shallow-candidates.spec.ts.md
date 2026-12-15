---
source: tests/unit/scripts/audit/shallow-candidates.spec.ts
source_sha256: 658316b0d62e04cd42b47ae9fe5bcb012e53bad545e58a1d449c7f95c0f4622f
context_sha256: a3a4d3d5765914fcb5107142d8357165272454da1d94ad0db90eef6a00e25779
generated_at: 2026-12-14T12:30:09.965790+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/shallow-candidates.spec.ts

## Purpose

Vitest unit tests for `findShallowCandidates`, the analysis behind the `code-shape` audit. Each case builds a tiny in-memory TypeScript program, so every expected count can be verified by eye.

## Key elements

- `ROOT` (`/repo`): virtual repo root for all in-memory files.
- `analyse(files, scope = ['src'])`: builds a `ts.CompilerHost` over a map of repo-relative path → source text. It uses `noLib`, ESNext modules and Bundler resolution, and creates source files with parent pointers set. It then calls `ts.createProgram` and `findShallowCandidates(program, ROOT, scope)`, which returns a `ShallowReport`.
- `namesOf(entries)`: maps a candidate list to `name`, or to `file` for file entries.
- `describe` blocks, one per report field:
  - **`smallAndRare`**: lists functions with a body of at most three lines and one or two users, and reports `name`, `file`, `line`, `bodyLines`, `references` and `referencedFrom`. Renamed imports count as uses of the same function. It excludes functions with more than two users, with no users (dead code is knip's job), or with a body longer than three lines. A test file counts as a user but is never itself listed. Functions inside a module's own `tests/` folder are never listed.
  - **`passThroughs`**: lists functions whose body only forwards their own parameters, and reports the callee in `forwardsTo` (e.g. `repo.find`, `Math.max`). Partial application, reordered arguments and multi-statement block bodies are not pass-throughs.
  - **`optionalNeverPassed`**: lists optional or defaulted parameters that no call site supplies. A function is left out once any caller passes the parameter, or when the function is also passed as a callback (e.g. `[1].map(at)`).
  - **`lazyFiles`**: lists files with at most two exports and one importer, and reports `exports`, `importedBy` and `published`. It leaves out files with more than two exports and files the module layout requires (e.g. `routes.ts` next to `module.ts`).
  - **`published`**: a flag on `smallAndRare` and `lazyFiles` entries. It is true for names reachable through a module barrel, including through an intermediate `index` with `export *`. A named re-export publishes only that name, not the whole file, and an alias is followed back to the source name. The visible part of the file also has a case where a file is re-exported with `export *`, but the rest of that test is not shown.

## Relationships

Imports `findShallowCandidates` and the `ShallowReport` type from `scripts/audit/code-shape/scripts/shallow-candidates.ts`, the only unit under test. It also uses the `typescript` compiler API directly to build programs.

## Notes

- The tests avoid real files. A custom compiler host serves sources, so imports resolve to their declarations across files without any standard library.
- Parent pointers are required (`createSourceFile(…, true)`) because the analysis walks up the tree.
- Thresholds visible in the tests: body ≤ 3 lines, references ≤ 2, exports ≤ 2.

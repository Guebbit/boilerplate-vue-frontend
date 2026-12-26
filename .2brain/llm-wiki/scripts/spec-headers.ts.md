---
source: scripts/spec-headers.ts
source_sha256: e1db6850dbe39fd86ae327faa1ee2a063e829a0e9464ee02ee46493d4ed4cf54
context_sha256: 1df1a71ab7c954dc7d1b8cc8643576a4cffb6ce43309c7e7aa1a8d4562864b77
generated_at: 2026-12-24T23:27:46.109421+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/spec-headers.ts

## Purpose
Defines and validates the `// requires-module: a, b` header that cross-module specs carry. The header records which modules' data a spec borrows, which imports can't show. It lets someone removing a module start from `git grep "requires-module:.*\bnotes\b"`. The file also provides the check that keeps those headers accurate.

## Key elements
- `REQUIRES_MODULE`: a multiline regex that matches the header line (`// requires-module: <list>`).
- `requiredModules(source)`: internal. Parses the header into a list of module names. It returns `undefined` if there is no header, and `none` yields an empty list.
- `walkTypeScript(directory)`: internal. Recursively collects `.ts` files, and returns an empty list if the directory doesn't exist.
- `scannedSpecFiles(repoRoot)`: exported. Returns every `.ts` file under `tests/e2e/specs/`. It is exported so a spec can compare its count against an independent glob and reject a scan that found nothing.
- `headerProblems(repoRoot, knownModules)`: exported. Returns one-sentence problems, and an empty array means all headers are sound. It reports two kinds:
  - A spec whose path contains `/journeys/` has no header (`none` counts as a header).
  - A header names a module that is not in `knownModules`.

## Relationships
- `tests/unit/scripts/spec-headers.spec.ts` is the unit spec for this module's exports.
- `tests/cross-cutting/journey-headers.spec.ts` is a cross-cutting spec in the same area, and it is the likely consumer of `headerProblems` and `scannedSpecFiles`. The dependency graph links them, but the file content doesn't show how it uses them.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. The file content doesn't show how it relates.

## Notes
- The check fails closed in both directions: a missing header in `journeys/` is an error, and so is an unknown module name.
- Specs outside `journeys/` may omit the header, but if they have one, its module names are still validated.
- Only the first matching header line in a file is read.
- `knownModules` is supplied by the caller. The source documents it as "every module name that exists".
- Paths in messages are repo-relative with `/` separators on every platform.

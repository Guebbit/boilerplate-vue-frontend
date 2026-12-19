---
source: scripts/spec-headers.ts
source_sha256: e1db6850dbe39fd86ae327faa1ee2a063e829a0e9464ee02ee46493d4ed4cf54
context_sha256: 1df1a71ab7c954dc7d1b8cc8643576a4cffb6ce43309c7e7aa1a8d4562864b77
generated_at: 2026-12-19T04:29:26.590018+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/spec-headers.ts

## Purpose
Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records which modules' data a spec borrows, which imports can't show. It also gives a starting point for removing a module (`git grep "requires-module:.*\bnotes\b"`).

## Key elements
- `REQUIRES_MODULE` (private regex) matches a single `// requires-module: …` line anywhere in a file (multiline mode).
- `requiredModules(source)` (private) returns the module names listed in a spec's header. It returns `undefined` if there is no header. `none` is filtered out, so a `none` header gives an empty list.
- `walkTypeScript(directory)` (private) recursively collects `.ts` files. A missing directory gives an empty list.
- `scannedSpecFiles(repoRoot)` (exported) returns every `.ts` file under `tests/e2e/specs/`.
- `headerProblems(repoRoot, knownModules)` (exported) returns one sentence per problem, and an empty array when all headers are sound. It reports two kinds of problem:
  - A file whose path contains `/journeys/` has no header (`none` counts as a header).
  - A header names a module that is not in `knownModules`.

## Relationships
- `tests/unit/scripts/spec-headers.spec.ts` is the unit test for this module.
- `tests/cross-cutting/journey-headers.spec.ts` uses these exports to enforce the headers across the repo. `scannedSpecFiles` is exported so a spec can compare its count against an independent glob and reject a scan that found nothing.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. Nothing in this file shows how it interacts with it.

## Notes
- The check fails in both directions: a journey spec with no header is an error, and so is a header naming an unknown module.
- Specs outside `journeys/` may omit the header. They are checked only if they have one.
- `none` marks "needs no module", which separates an intentional empty header from a forgotten one.
- Only the first matching header line in a file is read.
- Reported paths are repo-relative and use `/` separators on every platform.
- Callers supply `knownModules` (every module name that exists). This file does not discover modules itself.
- Background is in `docs/understand/modules-adding-and-deleting.md`.

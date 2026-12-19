---
source: scripts/spec-headers.ts
generated_at: 2026-12-19T06:06:47.326154+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/spec-headers.ts

## Purpose
Defines the `// requires-module: a, b` header that cross-module specs carry, and the check that keeps it accurate. The header is a one-line fact that imports cannot show: which modules' data a spec borrows. It also gives a starting point when removing a module by hand (`git grep "requires-module:.*\bnotes\b"`). Further guidance is in `docs/understand/modules-adding-and-deleting.md`.

## Key elements
- `REQUIRES_MODULE` (private regex): matches a `// requires-module: …` line anywhere in a spec (multiline flag).
- `requiredModules(source)` (private): returns the comma-separated names from the header, trimmed. `none` is filtered out, so it yields `[]`. It returns `undefined` when the spec has no header.
- `walkTypeScript(directory)` (private): recursively lists `.ts` files, and returns `[]` if the directory does not exist.
- `scannedSpecFiles(repoRoot)` (exported): every `.ts` file under `tests/e2e/specs/`. It is exported so a spec can compare the count against an independent glob and reject a scan that found nothing.
- `headerProblems(repoRoot, knownModules)` (exported): returns one sentence per problem, or an empty array if all headers are sound. It reports two kinds of problem:
  - A spec whose path contains `/journeys/` has no header (`none` counts as a header).
  - A header names a module that is not in `knownModules`.

## Relationships
- `tests/unit/scripts/spec-headers.spec.ts` is the unit test for this module.
- `tests/cross-cutting/journey-headers.spec.ts` is the likely consumer of `headerProblems` and `scannedSpecFiles`. It would run the check against the real repo.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. The file content does not show how the two interact.

## Notes
- The check fails closed in both directions: a missing header in `journeys/` and a header naming a nonexistent module both count as problems.
- Specs outside `journeys/` may omit the header, but if they have one, its module names are still validated.
- Only the first matching header line in a file is read.
- Paths in messages are repo-relative with `/` separators, whatever the OS.
- `none` is deliberate: it distinguishes a spec that needs no module from one where the header was forgotten.
- `knownModules` is documented as every module name that exists (the `module.yaml` folders); the caller supplies it.

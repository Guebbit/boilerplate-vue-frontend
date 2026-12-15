---
source: scripts/spec-headers.ts
source_sha256: e1db6850dbe39fd86ae327faa1ee2a063e829a0e9464ee02ee46493d4ed4cf54
context_sha256: 226f48619af5a8f59970adeeea1cb7f12497ab8e973112be1a6dc17648955a13
generated_at: 2026-12-14T09:46:55.206582+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/spec-headers.ts

## Purpose
Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers accurate. The header records a fact imports can't show: which modules' data a spec borrows. This makes removing a module tractable, starting from `git grep "requires-module:.*\bnotes\b"`. See `docs/understand/modules-adding-and-deleting.md`.

## Key elements
- `REQUIRES_MODULE` (private regex): matches a `// requires-module: ...` line anywhere in a file (multiline mode).
- `requiredModules(source)` (private): returns the comma-separated module names from the header, trimmed, with `none` filtered out. Returns `undefined` if there is no header. A `none` header yields `[]`, so a forgotten header differs from a deliberate "needs no module".
- `walkTypeScript(directory)` (private): recursively lists `.ts` files, returning `[]` if the directory is absent.
- `scannedSpecFiles(repoRoot)` (exported): every `.ts` file under `tests/e2e/specs/`. It is exported so a spec can compare it with an independent glob and reject a scan that found nothing.
- `headerProblems(repoRoot, knownModules)` (exported): returns one-sentence problem strings, or `[]` when all headers are sound. It reports two kinds of problem:
  - a spec whose path contains `/journeys/` has no header (or `none`);
  - a header names a module not in `knownModules`.

## Relationships
- `tests/cross-cutting/journey-headers.spec.ts` is the consumer of this script's exports. It is expected to run the check against the real repo, using `scannedSpecFiles` for the non-empty-scan guard and `headerProblems` for the assertions.
- `tests/unit/scripts/spec-headers.spec.ts` is the unit test for this script's behavior.

## Notes
- The check is fail-closed in both directions: a missing header in `journeys/` and an unknown module name both count as problems.
- Specs outside `journeys/` may omit the header without error, but if they have one, its names are still validated.
- Only the first `requires-module:` line in a file is read, and the line must start at column 0 with `// requires-module:`.
- Paths in messages are repo-relative with `/` separators on all platforms.
- `knownModules` is supplied by the caller (the list of existing module names); this file does not discover modules itself.

---
source: scripts/spec-headers.ts
source_sha256: e1db6850dbe39fd86ae327faa1ee2a063e829a0e9464ee02ee46493d4ed4cf54
context_sha256: 226f48619af5a8f59970adeeea1cb7f12497ab8e973112be1a6dc17648955a13
generated_at: 2026-12-14T07:59:02.387652+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/spec-headers.ts

## Purpose
Defines the `// requires-module: a, b` header that cross-module e2e specs carry, and the check that keeps those headers truthful. The header records a fact imports cannot show: which modules' data a spec borrows. It makes removing a module greppable (`git grep "requires-module:.*\bnotes\b"`). See `docs/understand/modules-adding-and-deleting.md`.

## Key elements
- `REQUIRES_MODULE` (private regex): matches the first `// requires-module: …` line, multiline mode.
- `requiredModules(source)` (private): parses a spec's text into a list of module names. Returns `undefined` if there is no header. `none` is filtered out, so `none` gives an empty list.
- `walkTypeScript(directory)` (private): recursively lists `.ts` files. A missing directory gives an empty list.
- `scannedSpecFiles(repoRoot)` (exported): every `.ts` file under `tests/e2e/specs/`. It is exported so a spec can compare the count against an independent glob and reject an empty scan.
- `headerProblems(repoRoot, knownModules)` (exported): returns one-sentence problem strings, or an empty array if all headers are sound. It reports two kinds of problem:
  - A spec whose path contains `/journeys/` has no header. `none` counts as a header.
  - A header names a module that is not in `knownModules`.

## Relationships
- `tests/unit/scripts/spec-headers.spec.ts` is the unit spec for this module.
- `tests/cross-cutting/journey-headers.spec.ts` is the cross-cutting spec that enforces the headers. It is the likely consumer of `headerProblems` and `scannedSpecFiles`.
- `knownModules` is supplied by the caller rather than computed here.

## Notes
- The check fails closed in both directions: a missing header in `journeys/` and an unknown module name are both errors.
- Specs outside `journeys/` may omit the header. Their headers are still validated if present.
- Only the first header line in a file is read. Names are comma-separated and trimmed.
- Paths in messages are repo-relative with `/` separators on every platform.
- The regex carries an ESLint disable for `regexp/no-super-linear-backtracking`. The justification is that the input is repo-authored spec files, not untrusted.

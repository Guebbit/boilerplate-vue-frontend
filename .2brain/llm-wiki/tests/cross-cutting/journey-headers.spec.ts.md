---
source: tests/cross-cutting/journey-headers.spec.ts
source_sha256: e530e131c5dfa6025dadf0ce877f7fb63dd09783105d76026324e07fe135a7f2
context_sha256: 8b0058d8953d59b3887d127e17696dd04328404452d6b59b79ae3c2d0f7a0fc6
generated_at: 2026-12-14T08:39:37.523431+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/journey-headers.spec.ts

## Purpose
A Vitest spec that runs the `requires-module` header checker against the real e2e spec tree. Cross-module specs under `tests/e2e/specs/journeys/` span several modules, so no module folder owns them. Each must declare `// requires-module: a, b` (or `none`) so that removing a module by hand can locate the specs that depend on it. The checker's own unit cases live in `tests/unit/scripts/spec-headers.spec.ts`.

## Key elements
- `REPO_ROOT`: the repo root, resolved as two directories above this file.
- Test "name only real modules, and every journey carries one": asserts `headerProblems(REPO_ROOT, Object.keys(moduleTiers))` returns `[]`.
- Test "reads as many files as an independent glob finds" (canary): globs `tests/e2e/specs/**/*.ts` with `globSync`, asserts at least one file is found, and asserts `scannedSpecFiles(REPO_ROOT)` has the same length. This guards against "no problems" meaning the scan silently read nothing.

## Relationships
- `scripts/spec-headers.ts`: provides `headerProblems` (the validation) and `scannedSpecFiles` (the list of files it scanned). This spec calls both.
- `scripts/module-manifest.ts`: provides `moduleTiers`. Its keys are the set of valid module names that headers may reference.

## Notes
- The spec does no parsing itself; it only wires the checker to the real tree and cross-checks file coverage against an independent glob.
- It uses `globSync` from `node:fs`.

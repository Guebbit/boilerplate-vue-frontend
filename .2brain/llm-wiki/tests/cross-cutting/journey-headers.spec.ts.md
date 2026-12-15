---
source: tests/cross-cutting/journey-headers.spec.ts
source_sha256: e530e131c5dfa6025dadf0ce877f7fb63dd09783105d76026324e07fe135a7f2
context_sha256: 8b0058d8953d59b3887d127e17696dd04328404452d6b59b79ae3c2d0f7a0fc6
generated_at: 2026-12-14T11:37:59.286584+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/journey-headers.spec.ts

## Purpose
A Vitest spec that runs the `requires-module` header checker against the real e2e spec tree. Cross-module specs under `tests/e2e/specs/journeys/` span several modules, so no single module folder owns them. Each spec must declare a `// requires-module: a, b` line (or `none`), so that removing a module by hand can find the specs that go with it. The checker's own unit cases live in `tests/unit/scripts/spec-headers.spec.ts`.

## Key elements
- `REPO_ROOT`: the repo root, resolved as two levels above this file via `import.meta.url`.
- Test "name only real modules, and every journey carries one": asserts `headerProblems(REPO_ROOT, Object.keys(moduleTiers))` equals `[]`.
- Test "reads as many files as an independent glob finds": a canary that compares `scannedSpecFiles(REPO_ROOT)` with the count from `globSync('tests/e2e/specs/**/*.ts')`. The glob must find at least one file and the counts must match. This keeps an empty problem list from meaning the scan silently found nothing.

## Relationships
- `scripts/spec-headers.ts`: supplies `headerProblems` (the checker) and `scannedSpecFiles` (the list of specs it reads).
- `scripts/module-manifest.ts`: supplies `moduleTiers`. Its keys are the set of valid module names that headers may reference.

## Notes
- The canary uses an independent `node:fs` `globSync`, so it will fail if the checker's file discovery drifts from the `tests/e2e/specs/**/*.ts` pattern.

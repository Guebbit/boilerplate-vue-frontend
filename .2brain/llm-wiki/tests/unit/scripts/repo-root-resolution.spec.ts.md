---
source: tests/unit/scripts/repo-root-resolution.spec.ts
source_sha256: fc26a9d808eefb700bf0cabb65fc7192eedb018df9fe7bb4b70d7cff1f8efcfc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:25:06.306692+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-root-resolution.spec.ts

## Purpose
A Vitest guard that checks every file under `scripts/` that walks up from `import.meta.dirname` to the repo root actually arrives there. These walks use a hard-coded number of `'..'` segments, so moving a script one folder deeper would silently retarget it. The test resolves each walk for real and requires the result to be the repo root, containing `package.json`.

## Key elements
- `REPO_ROOT`: the repo root, computed as three levels above this test file.
- `ROOT_WALK`: a regex matching `path.resolve(import.meta.dirname, ...)` and `path.join(import.meta.dirname, ...)`. It captures the argument list after the directory.
- `RootWalk`: an interface of `{ file, levels }`, giving the script's path and how many `'..'` segments it climbs.
- `rootWalks()`: globs `scripts/**/*.ts` from `REPO_ROOT`, normalizes separators to `/` and sorts the results. It reads each file as text, then counts the quoted `".."` / `'..'` segments in each regex match.
- Test `finds the walks it is meant to check`: asserts that `rootWalks()` returns at least one walk. It guards against the regex silently matching nothing, which would make the other assertions vacuous.
- Parameterized test (`it.each(rootWalks())`): for each walk, it resolves `levels` `..` segments from the script's directory and asserts two things.
  - `package.json` exists in the resolved directory, checked via `globSync`.
  - The resolved path equals `REPO_ROOT`.

## Relationships
No graph neighbors. The file is self-contained and depends only on Node built-ins (`node:fs`, `node:path`, `node:url`) and Vitest. It inspects the `scripts/` directory by reading source text, not through imports.

## Notes
- Scripts are read as text instead of imported because they spawn processes and read `.env` at module scope, so importing them would execute them.
- The `package.json` check is a separate assertion from the path equality check because a too-short walk lands on `scripts/`. That path resolves cleanly but holds no manifest, which is how such a fault goes unnoticed.
- Only walks written in the `path.resolve|join(import.meta.dirname, '..', ...)` form are detected. Other ways of reaching the root are not checked.
- The regex argument capture stops at the first `)`, so nested calls in the argument list would truncate the count.
- `globSync` is imported from `node:fs`, and `toSorted` is used, so this needs a recent Node version.

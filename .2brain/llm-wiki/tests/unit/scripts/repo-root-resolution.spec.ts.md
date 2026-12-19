---
source: tests/unit/scripts/repo-root-resolution.spec.ts
source_sha256: fc26a9d808eefb700bf0cabb65fc7192eedb018df9fe7bb4b70d7cff1f8efcfc
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T06:46:01.035382+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-root-resolution.spec.ts

## Purpose
A Vitest guard that checks every `scripts/**/*.ts` file that climbs to the repo root with a hard-coded number of `..` segments actually ends up at the root. Moving a script one folder deeper would silently retarget the walk. The test resolves each walk for real and requires the result to equal the repo root and contain `package.json`.

## Key elements
- `REPO_ROOT`: the repo root, resolved as three levels above this spec file.
- `ROOT_WALK`: a regex matching `path.resolve(import.meta.dirname, ...)` and `path.join(import.meta.dirname, ...)`. It captures the argument list after the directory.
- `RootWalk`: an interface holding `file` (the script path) and `levels` (the number of `..` segments).
- `rootWalks()`: globs `scripts/**/*.ts` from `REPO_ROOT`, normalises path separators to `/`, and sorts the paths. It reads each file as text, runs `ROOT_WALK`, and counts the quoted `".."` / `'..'` arguments.
- Test `finds the walks it is meant to check`: asserts that at least one walk is found. This guards against the regex silently matching nothing, which would make the other tests pass vacuously.
- Parameterised test (`it.each(rootWalks())`): for each walk, resolves `..` × `levels` from the script's directory. It asserts that the directory holds a `package.json` and that it equals `REPO_ROOT`.

## Relationships
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is listed as a graph neighbour. This file has no imports from it and no visible interaction with it. Both are unit specs for `scripts/`.
- It depends on `scripts/**/*.ts` as input data, read as text and never imported.

## Notes
- The scripts are read as text, not imported, because they spawn processes and read `.env` at module scope. Importing one would run it.
- The `package.json` check is needed in addition to the `REPO_ROOT` equality check. A walk that is too short can resolve to a valid directory such as `scripts/`, which has no manifest.
- The regex only recognises walks written as `path.resolve`/`path.join` with `import.meta.dirname`. Other ways of locating the root are not checked.
- The `..` count only matches quoted `".."` or `'..'` arguments. A segment such as `'../..'` would not be counted.
- `REPO_ROOT` assumes this file stays exactly three levels below the root, so moving the spec would break it.
- `globSync` and `toSorted` are used, so a recent Node.js version is required.

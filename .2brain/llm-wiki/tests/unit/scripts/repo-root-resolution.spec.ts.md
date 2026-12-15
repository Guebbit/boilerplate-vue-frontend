---
source: tests/unit/scripts/repo-root-resolution.spec.ts
source_sha256: fc26a9d808eefb700bf0cabb65fc7192eedb018df9fe7bb4b70d7cff1f8efcfc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:41:16.191757+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-root-resolution.spec.ts

## Purpose
A Vitest guard that every file under `scripts/` that walks up from its own directory to the repo root with a hard-coded number of `..` segments actually arrives there. Moving a script one folder deeper would silently retarget the walk. This test resolves each walk for real and requires the result to be the repo root, which must contain `package.json`.

## Key elements
- `REPO_ROOT`: the repo root, computed as three levels above this test file.
- `ROOT_WALK`: a regex matching `path.resolve(import.meta.dirname, ...)` and `path.join(import.meta.dirname, ...)`. It captures the argument list after the directory.
- `RootWalk`: an interface of `{ file, levels }`, where `levels` is the number of `..` segments in the walk.
- `rootWalks()`: globs `scripts/**/*.ts` from `REPO_ROOT`, normalizes separators to `/` and sorts the paths. It reads each file as text, finds every `ROOT_WALK` match, and counts the quoted `".."` or `'..'` arguments.
- `describe` block "a script that walks up to the repo root lands on it":
  - "finds the walks it is meant to check" asserts that `rootWalks()` returns at least one entry. This stops a regex that no longer matches from making the other assertions vacuous.
  - A parameterized `it.each(rootWalks())` test runs once per walk. It resolves the script's directory plus `levels` `..` segments, then asserts two things:
    - The resolved directory contains `package.json`, checked with `globSync`.
    - The resolved directory equals `REPO_ROOT`.

## Relationships
No graph neighbors. It reads the `scripts/` source files as text from disk and does not import them.

## Notes
- Scripts are read as text and never imported, because they spawn processes and read `.env` at module scope. Importing one would run it.
- The `package.json` check comes first and carries a message naming the file and its resolved path. A too-short walk can land on `scripts/`, which resolves cleanly as a path but holds no manifest.
- Only walks written with `import.meta.dirname` and string-literal `".."` arguments are detected. Other ways of reaching the root are not covered. Because the regex's capture stops at the first `)`, a walk whose arguments contain a nested call would be counted incorrectly.
- The test uses `globSync` from `node:fs` and `Array.prototype.toSorted`, so it needs a recent Node version that provides both.
- `REPO_ROOT` depends on this file's location (`tests/unit/scripts/`). Moving the test would break the root calculation.

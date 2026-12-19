---
source: tests/unit/scripts/repo-root-resolution.spec.ts
source_sha256: fc26a9d808eefb700bf0cabb65fc7192eedb018df9fe7bb4b70d7cff1f8efcfc
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T04:47:55.844132+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-root-resolution.spec.ts

## Purpose
A Vitest guard that checks every `scripts/**/*.ts` file that walks up to the repo root with `path.resolve/join(import.meta.dirname, '..', ...)` really ends up at the root. The walk uses a hard-coded number of `..` segments. Moving a script one folder deeper would silently point it somewhere else. This test resolves each walk and checks the result.

## Key elements
- `REPO_ROOT`: the repo root, computed as three levels above this spec file.
- `ROOT_WALK`: a regex matching `path.resolve(import.meta.dirname, ...)` and the `path.join` equivalent. It captures the arguments after the directory.
- `RootWalk`: an interface, `{ file, levels }`, where `levels` is the count of quoted `".."` segments.
- `rootWalks()`: globs `scripts/**/*.ts` from `REPO_ROOT` and normalises the paths to forward slashes. It sorts them, reads each file as text, and returns one `RootWalk` per regex match.
- Test `finds the walks it is meant to check`: asserts `rootWalks().length > 0`, so a regex that stops matching can't make the suite pass with no checks.
- Parameterised test (`it.each(rootWalks())`): for each walk, resolves `..` × `levels` from the script's directory and asserts two things:
  - The resolved directory contains `package.json`.
  - The resolved path equals `REPO_ROOT`.

## Relationships
The only graph neighbor is `tests/unit/scripts/mutation/ci/waves.spec.ts`. It is another spec under `tests/unit/scripts/`, and this file doesn't import it. The file reads `scripts/` sources as text and doesn't import them.

## Notes
- Scripts are read as text, not imported, because they spawn processes and read `.env` at module scope. Importing them would run those side effects.
- The `package.json` check is separate from the equality check. A walk that is too short can resolve to a real directory such as `scripts/` that has no manifest, so a path-only check would miss it.
- The regex only matches walks written against `import.meta.dirname` with literal `".."` or `'..'` arguments. The `[^)]*` capture stops at the first `)`, so an argument containing a nested call would be cut short. Other styles aren't checked.
- `REPO_ROOT` depends on this file staying exactly three levels below the root.
- The file uses `globSync` from `node:fs` and `Array.prototype.toSorted`, so it needs a recent Node version.

---
source: tests/cross-cutting/mutate-scope.spec.ts
source_sha256: 6cca98c7fcdfe6bd7474352850ddb7fa56a4cb3dbe5e346e53336889808e523a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:40:58.124982+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/mutate-scope.spec.ts

## Purpose
A Vitest spec that guards the Stryker mutation scope. `stryker.config.json`'s `mutate` array is the only thing deciding which files count toward the mutation score, and a glob that matches nothing fails silently (e.g. after a directory is renamed). This test turns that silent gap into a failing test.

## Key elements
- `PROJECT_ROOT`: `process.cwd()`. It is used instead of an `import.meta.url`-derived path because Vite serves the module under vitest, so `import.meta.url` isn't a `file:` URL.
- `mutatePatterns()`: reads and parses `stryker.config.json` from the project root and returns its `mutate` string array.
- `mutatedFiles()`: splits the patterns into includes and `!`-prefixed excludes (with the `!` stripped). It then runs `globSync` from `node:fs` with those includes and excludes, and returns the matching files as a `Set`.
- Test `finds files to mutate`: a canary asserting `mutatedFiles().size > 0`, so the check below can't pass over an empty sweep.
- Test `expands every include pattern to at least one real file`: globs each non-negated pattern on its own and expects the list of patterns that match zero files to equal `[]`.

## Relationships
No graph neighbors; the file is self-contained. It imports only `node:fs`, `node:path` and `vitest`.

## Notes
- Tests must run with the project root as the working directory, since the config path and globs are resolved from `process.cwd()`.
- Exclusion patterns are applied only in the aggregate `mutatedFiles()` check. The per-pattern emptiness check globs each include pattern without excludes, so a pattern whose matches are all excluded would still pass.
- It uses `globSync` from `node:fs`, which requires a Node version that provides it.

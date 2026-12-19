---
source: tests/cross-cutting/mutate-scope.spec.ts
source_sha256: 6cca98c7fcdfe6bd7474352850ddb7fa56a4cb3dbe5e346e53336889808e523a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:27:39.015895+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/mutate-scope.spec.ts

## Purpose
A Vitest guard that checks the Stryker mutation scope still matches real files. The `mutate` array in `stryker.config.json` is the only thing that decides which files count toward the mutation score. A glob that matches nothing, for example after a directory rename, would silently stop measuring that code. This spec turns that silent gap into a failing test.

## Key elements
- `PROJECT_ROOT`: set to `process.cwd()`. Under vitest the module is served by Vite, so `import.meta.url` isn't a `file:` URL and can't be used to find the directory.
- `mutatePatterns()`: reads and parses `stryker.config.json` from the project root and returns its `mutate` string array. Entries starting with `!` are exclusions.
- `mutatedFiles()`: splits the patterns into includes and `!`-prefixed excludes (with the `!` stripped). It runs `globSync` with the includes and returns the matching files as a `Set`.
- Test `finds files to mutate`: a canary that asserts the mutated file set is non-empty, so the next test can't pass over nothing.
- Test `expands every include pattern to at least one real file`: globs each include pattern on its own and asserts that the list of patterns matching zero files is empty.

## Relationships
No graph neighbors. The file is self-contained and uses only `node:fs`, `node:path` and `vitest`.

## Notes
- The per-pattern check doesn't pass the exclude list to `globSync`. It only confirms each include glob matches something on disk, even if exclusions would later remove those files.
- `globSync` is imported from `node:fs`.
- Paths resolve against `process.cwd()`, so the tests assume vitest runs from the project root.

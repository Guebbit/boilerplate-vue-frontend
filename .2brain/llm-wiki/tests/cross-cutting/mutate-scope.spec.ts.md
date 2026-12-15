---
source: tests/cross-cutting/mutate-scope.spec.ts
generated_at: 2026-12-14T11:39:29.805874+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/mutate-scope.spec.ts

## Purpose
A vitest spec that checks the `mutate` globs in `stryker.config.json` still match real files. That config is the only place that decides which files count toward the mutation score. A glob that matches nothing, for example after a directory is renamed, would silently stop measuring that code. This spec turns that silent gap into a failing test.

## Key elements
- `PROJECT_ROOT`: set to `process.cwd()`. The code comment says `import.meta.url` can't be used because Vite serves the module under vitest, so the URL isn't a `file:` URL.
- `mutatePatterns()`: reads and parses `stryker.config.json` from the project root and returns its `mutate` array. Entries are positive globs, and a `!` prefix marks an exclusion.
- `mutatedFiles()`: splits the patterns into includes and excludes (with the `!` stripped). It then runs `globSync` from `node:fs` with `cwd` set to the project root and returns the matching files as a `Set`.
- Test "finds files to mutate": a canary that asserts `mutatedFiles().size > 0`. Without it, an empty sweep would make other assertions pass over nothing.
- Test "expands every include pattern to at least one real file": globs each include pattern on its own, with no excludes applied. It asserts that the list of patterns matching zero files is empty.

## Relationships
No graph neighbors. The file is self-contained and imports only Node's `fs` and `path` and vitest. At runtime it reads `stryker.config.json` from the working directory.

## Notes
- The per-pattern check ignores `!` exclusions. A pattern whose matches are all excluded still passes. Only the first test applies excludes, and it only checks that the combined result isn't empty.
- Paths resolve against the directory vitest is run from. Running it from elsewhere would read the wrong config, or none.
- It uses `globSync` from `node:fs`, which needs a Node version that provides it.

---
source: scripts/docs/repo-references.ts
generated_at: 2026-12-14T09:34:05.520401+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by the docs reference checker and the `local/comment-links` ESLint rule, so both agree on what counts as a real path. Caller-specific policies, such as `./relative` resolution under VitePress or paired-repo tokens, stay in the callers.

## Key elements
- `ROOT`: the repo root, resolved from `import.meta.url` (ESM, so no `__dirname`).
- `ALLOWED`: a list of `{ prefix, reason }` entries for paths that are legitimately absent from a clean checkout. These are generated or run outputs: `reports/*`, `dist/`, `node_modules/`, Cypress artefacts, `.env`, `contracts/rest.generated/`, `config.js`, and similar. Matching is by prefix.
- `GENERATED_SUFFIXES` (private): currently a single suffix for generated TypeScript outputs (the `generated` infix before `.ts`). Any token ending in it is exempt, however much of the path is spelled.
- `allowed(token)`: true if the token has a generated suffix, equals a prefix (ignoring the trailing `/`), starts with an entry's prefix, or is a parent directory of an entry.
- `NOT_A_PATH`: a regex for characters (whitespace, quotes, globs, brackets, `…`, etc.) that mark a span as prose, a glob, a type or a command rather than a path.
- `readAliases()`: reads the `paths` from `tsconfig.app.json`, stripping `//` comment lines before `JSON.parse`. It returns `{ prefix, target }` pairs such as `@/` → `src/`.
- `throughAliases(aliases, token)`: rewrites an `@alias/…` token to its real path. Non-`@` tokens pass through unchanged. It returns `undefined` when no alias claims the token (an npm package).
- `trackedTargets(root)`: runs `git ls-files` and returns two sets. `targets` holds every tail of every tracked path, including directories and their tails. `roots` holds the real top-level entries.
- `claimsAPath(roots, token)`: true if the last segment looks like a filename (known extension, non-empty stem) or the first segment is a real root entry.
- `resolves(targets, token)`: true if the token, with any of the `SPELLINGS` suffixes, is in `targets`. The suffixes are the empty string, the extensions `.ts`, `.tsx`, `.js`, `.vue`, `.json`, `.yaml`, `.yml` and `.md`, and the `index` forms (`index.ts`, `index.js`, `index.vue`) appended as a directory child.

## Relationships
- `scripts/docs/check-references.ts` and `scripts/eslint/comment-links.ts` are the two consumers named in the module doc. Each layers its own policy on these primitives.
- `scripts/git-base.ts` provides `gitEnvironment()`, the env passed to `git ls-files` in `trackedTargets`.
- `tests/unit/scripts/repo-references.spec.ts` is the unit test for these helpers.

## Notes
- `trackedTargets` skips anything under `.2brain/`. That directory mirrors sources as `<path>.md`, and a stale mirror page would otherwise make a deleted source file look valid through the `.md` spelling.
- It also drops files that `git ls-files` still lists but that no longer exist on disk (deleted, not yet staged).
- The tail and set design is a performance choice: a hash lookup replaces repeated `endsWith` scans across the whole tree.
- `roots` is built from the file list, not from `targets`. `targets` contains every tail, so a nested path such as `products/create` would otherwise make `products` look top-level.
- `throughAliases` matches wildcard aliases (ending in `/`) by prefix and bare aliases by exact equality, so `@api` does not claim `@api-platform/core`.
- `claimsAPath` checks only the last segment, so a suffix convention (a dotted name that is only an ending, not a file) is not mistaken for a file.
- Entries in `ALLOWED` need a stated reason; the comment says a path with no reason to be absent belongs in the findings.
- Alias data is read from `tsconfig.app.json` rather than copied, so it cannot go stale silently.

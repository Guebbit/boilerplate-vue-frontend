---
source: scripts/docs/repo-references.ts
generated_at: 2026-12-19T04:23:45.786209+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` ESLint rule (every `.ts` comment), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay in each caller.

## Key elements
- `ROOT`: the repo root, derived from `import.meta.url` because the package is ESM and has no `__dirname`.
- `ALLOWED`: a list of `{ prefix, reason }` entries for paths that are legitimately missing from a clean checkout. These are generated outputs, reports, build artefacts, Cypress artefacts, `.env`, `node_modules/`, and the like. Every entry needs a stated reason.
- `allowed(token)`: true if the token ends in a generated-file suffix (currently only the `.generated.ts` suffix), equals or starts with an `ALLOWED` prefix, or is a directory on the way to a prefix (so `reports` is covered by `reports/mutation/`).
- `NOT_A_PATH`: a regex for characters (whitespace, glob, bracket, quote, `…` and others) that mark a span as prose, a glob, a type or a command rather than a path.
- `readAliases()`: reads `paths` from `tsconfig.app.json` after stripping `//` comment lines, since the file is JSONC. It returns `{ prefix, target }` pairs, for example `@/` → `src/`.
- `throughAliases(aliases, token)`: rewrites `@alias/...` tokens to the real path. A token that doesn't start with `@` is returned unchanged. An unclaimed `@scope/name` returns `undefined`, because it is an npm package.
- `trackedTargets(root)`: runs `git ls-files` and returns `{ targets, roots }`. `targets` holds every tail of every tracked path and of every directory on the way to one. `roots` holds the real top-level entries.
- `claimsAPath(roots, token)`: true if the last segment looks like a filename (known extension, non-empty stem) or the first segment is a real top-level entry.
- `resolves(targets, token)`: true if the token, with any of a fixed list of spellings appended (nothing, several file extensions, or an `index` file suffix for `.ts`, `.js` and `.vue`), is in `targets`. This lets module specifiers like `@api` resolve.

## Relationships
- `check-references.ts` and `scripts/eslint/comment-links.ts` are the two consumers named in the module doc. Each layers its own policy on these primitives.
- `scripts/git-base.ts` provides `gitEnvironment()`, which `trackedTargets` passes as the env for `git ls-files`.
- `tests/unit/scripts/repo-references.spec.ts` is the unit test for these primitives.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- `trackedTargets` drops files under `.2brain/`. That directory mirrors each source file as `<path>.md`, and a stale mirror would let the `.md` spelling vouch for a deleted source file.
- `trackedTargets` also drops files that `git ls-files` still lists but that no longer exist on disk, such as deleted but unstaged files.
- Targets are precomputed as a `Set` of tails, so each lookup is a hash check instead of an `endsWith` scan. The sweep makes over a thousand queries with many spellings each.
- `roots` comes from the file list and not from `targets`, because `targets` contains every tail. Otherwise a nested path like `products/create.vue` would make `products` look top-level.
- `claimsAPath` checks the last segment only, so a suffix convention (a name starting with a dot, such as a `.visual.cy.ts`-style suffix) isn't read as a filename just because a filename sits inside it.
- Alias matching: a wildcard alias (trailing `/`) matches by prefix, and a bare alias must match the whole token, so `@api` does not claim `@api-platform/core`.
- Add new `ALLOWED` entries only when the path has a real reason to be absent. A path with no such reason belongs in the findings.

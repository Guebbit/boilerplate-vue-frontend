---
source: scripts/docs/repo-references.ts
source_sha256: ff4afbb6614068f923888ccb7585bd2eb188d22a238a68a5380db03b42ca9cca
context_sha256: fec07685c20507186250ba4527e47913c1a2a3e603d9f93bd3d34f72972a3f81
generated_at: 2026-12-24T23:15:22.126424+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (all `docs/*.md` pages) and the `local/comment-links` ESLint rule (all `.ts` comments), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` links and paired-repo tokens, stay with the callers and sit on top of these primitives.

## Key elements
- `ROOT`: the repo root, resolved two levels above this file via `import.meta.url` (ESM, so no `__dirname`).
- `ALLOWED`: a list of `{ prefix, reason }` entries for paths that are legitimately absent from a clean checkout. These are generated outputs, reports, Cypress artefacts, build output, gitignored files and a few non-path names. Each entry must carry a reason.
- `allowed(token)`: true if the token ends in one of the generated-file suffixes, equals or starts with an `ALLOWED` prefix, or is a directory leading to one (e.g. `reports` for `reports/mutation/`).
- `NOT_A_PATH`: a regex for characters (whitespace, glob, bracket, quote, `…` and others) that mark a span as prose, a glob, a type or a command rather than one path.
- `readAliases()`: reads `compilerOptions.paths` from `tsconfig.app.json`, after stripping `//` comment lines, and returns `{ prefix, target }` pairs such as `@/` → `src/`.
- `throughAliases(aliases, token)`: rewrites an `@alias/...` token to its real path. It returns the token unchanged if it doesn't start with `@`, and `undefined` if no alias claims it, which means it is probably an npm package.
- `trackedTargets(root)`: runs `git ls-files` and returns `{ targets, roots }`. `targets` is a set of every tail of every tracked path, plus every directory and its tails. `roots` is the set of real top-level entries.
- `claimsAPath(roots, token)`: true if the token's last segment looks like a filename (known extension) or its first segment is a real root entry.
- `resolves(targets, token)`: true if the token, under any spelling in `SPELLINGS`, is in `targets`. The spellings are bare, extension variants, and `/index.*`.

## Relationships
- `check-references.ts` and `scripts/eslint/comment-links.ts` are the two consumers of these primitives, as the module doc states.
- `scripts/git-base.ts` provides `gitEnvironment()`, which `trackedTargets` passes as the env for `git ls-files`.
- `tests/unit/scripts/repo-references.spec.ts` is the unit test for this module. `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked in the graph, but nothing in this file shows how.

## Notes
- `trackedTargets` excludes `.2brain/` files, because that directory mirrors each source file as `<path>.md`. A stale mirror could otherwise vouch for a deleted source file.
- `trackedTargets` drops files that `git ls-files` still lists but that no longer exist on disk (deleted and unstaged).
- `roots` is built from the file list, not from `targets`. `targets` holds every tail, so a nested path would make its inner directory look top-level.
- `targets` is precomputed as a set so the sweep does one hash lookup per candidate spelling instead of many `endsWith` comparisons.
- A bare alias such as `@api` must match whole. A wildcard alias such as `@/` matches by prefix. This stops `@api` from claiming `@api-platform/core`.
- `claimsAPath` tests only the last path segment, so a suffix convention is not mistaken for a file.
- `FILENAME` requires a non-empty stem and a known extension.
- `ALLOWED` matches by prefix, and the comment frames an entry as "an argument, not a mute button". A path with no reason to be absent should be reported as a finding.

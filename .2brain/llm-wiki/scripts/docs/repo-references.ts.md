---
source: scripts/docs/repo-references.ts
source_sha256: ff4afbb6614068f923888ccb7585bd2eb188d22a238a68a5380db03b42ca9cca
context_sha256: fec07685c20507186250ba4527e47913c1a2a3e603d9f93bd3d34f72972a3f81
generated_at: 2026-12-24T23:25:19.029686+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared machinery for deciding whether a path cited in prose or a comment still exists in this repo. It is used by `check-references.ts` (every `docs/*.md` page) and the `local/comment-links` ESLint rule (every `.ts` comment), so both agree on what counts as a real path. Caller-specific policies, such as VitePress `./relative` resolution and paired-repo tokens, stay in the callers.

## Key elements
- `ROOT`: the repo root, resolved from `import.meta.url` (ESM, so no `__dirname`).
- `ALLOWED`: a list of `{ prefix, reason }` entries for paths that legitimately don't exist in a clean checkout. These are generated outputs, report directories, Cypress artefacts, build output, `.env`, and a few bare names such as Stryker's mutation report, `config.js` and `driver.js`. Matching is by prefix, and each entry must carry a reason.
- `allowed(token)`: true if the token ends in a generated-file suffix (`.generated.ts`), sits under an `ALLOWED` prefix, equals one, or is a directory on the way to one (so `reports` is covered).
- `NOT_A_PATH`: a regex of characters (whitespace, glob and bracket characters, quotes, `…` and others) that mark a span as prose, a glob, a type or a command rather than a path.
- `readAliases()`: reads `tsconfig.app.json` `compilerOptions.paths` and returns `{ prefix, target }` pairs (e.g. `@/` → `src/`). It strips whole-line `//` comments before `JSON.parse`.
- `trackedTargets(root)`: runs `git ls-files` and returns `{ targets, roots }`.
  - `targets` holds every tail of every tracked path, plus every directory on the way to one and its tails.
  - `roots` holds the real top-level entries.
- `throughAliases(aliases, token)`: rewrites an `@alias/…` token to its real path. It returns `undefined` for an unclaimed `@scope/name`, which is treated as an npm package. Non-`@` tokens pass through unchanged.
- `claimsAPath(roots, token)`: true if the last segment looks like a filename (known extension) or the first segment is a real top-level entry.
- `resolves(targets, token)`: true if the token plus any spelling in `SPELLINGS` is in `targets`. The spellings are bare, `.ts`, `.tsx`, `.js`, `.vue`, `.json`, `.yaml`, `.yml`, `.md`, and `/index.{ts,js,vue}`.

## Relationships
- Imports `gitEnvironment` from `scripts/git-base.ts`, and passes it as the `env` for the `git ls-files` call.
- `scripts/docs/check-references.ts` and `scripts/eslint/comment-links.ts` are the two consumers named in the module doc. Each layers its own policy on top of these primitives.
- `tests/unit/scripts/repo-references.spec.ts` is the unit test for this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. Nothing in this file shows how it interacts with it.

## Notes
- `trackedTargets` drops `.2brain/` entries. That directory mirrors each source file as `<path>.md`, so a stale mirror page could otherwise vouch for a deleted source file through the `.md` spelling.
- `trackedTargets` also drops files that `git ls-files` still lists but that no longer exist on disk (deleted, not yet staged).
- `roots` is built from the file list, not from `targets`, because `targets` contains every tail. Otherwise a nested file such as `products/create.vue` would make `products` look top-level.
- Tails are precomputed into a `Set` so the sweep (over a thousand tokens, each tried with about a dozen spellings) does one hash lookup per question instead of many `endsWith` comparisons.
- `claimsAPath` tests the last segment only, so a suffix convention (a name beginning with a dot, such as a `.visual.cy.ts`-style suffix) isn't mistaken for a filename.
- In `throughAliases`, wildcard aliases (prefix ending in `/`) match by prefix. Bare aliases must match whole, so `@api` doesn't claim `@api-platform/core`.
- Aliases are read from `tsconfig.app.json` rather than copied, to avoid a second table that could go stale.
- `ALLOWED` is meant to be an argument, not a mute button. A path with no reason to be absent should show up as a finding.

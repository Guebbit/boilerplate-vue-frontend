---
source: scripts/docs/repo-references.ts
generated_at: 2026-12-14T07:46:21.596154+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared machinery for deciding whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists in this repo. Both `check-references.ts` and the `local/comment-links` ESLint rule build on it, so they agree on what counts as a real path. Caller-specific policy (resolving `./relative` links for VitePress, paired-repo tokens, etc.) stays in the callers.

## Key elements
- `ROOT`: repo root, resolved from `import.meta.url` (ESM, so no `__dirname`).
- `ALLOWED`: list of `{ prefix, reason }` entries for paths that legitimately don't exist in a clean checkout. Examples are generated or gitignored outputs, such as `reports/*`, `dist/`, `contracts/rest.generated/`, Cypress artefacts, `.env`, and `config.js`. It also holds a few bare names that look like files (`driver.js`). Each entry must carry a reason.
- `allowed(token)`: true if the token ends in a generated-file suffix (the private `GENERATED_SUFFIXES` list, currently just the `.generated.ts` extension), or matches an `ALLOWED` entry. A match means the token is under the prefix, equals the prefix without its trailing slash, or is a directory on the way to the prefix.
- `NOT_A_PATH`: regex for characters (whitespace, quotes, globs, brackets, `…`, etc.) that mark a span as prose, a glob, a type or a command rather than one path.
- `readAliases()`: reads `tsconfig.app.json`, strips `//` comment lines, and returns `{ prefix, target }` pairs from `compilerOptions.paths`. Trailing `*` and a leading `./` are removed.
- `trackedTargets(root)`: runs `git ls-files` and returns `{ targets, roots }`.
  - `targets` is a set of every path tail and every directory tail.
  - `roots` is the set of top-level entries.
  - Files under `.2brain/` and files deleted from the tree but not yet staged are excluded.
- `throughAliases(aliases, token)`: rewrites `@alias/...` tokens to the real path. Non-`@` tokens pass through unchanged. An `@` token that no alias claims returns `undefined`, because it is treated as an npm package.
- `claimsAPath(roots, token)`: true if the last segment looks like a filename (known extension) or the first segment is a real top-level entry.
- `resolves(targets, token)`: true if the token, with any of the private `SPELLINGS` suffixes (the bare token, extensions such as `.ts`, `.vue`, `.md`, or an `index` file inside a directory), is in `targets`.

## Relationships
- `check-references.ts` (docs pages) and `scripts/eslint/comment-links.ts` (source comments) are the two consumers of these primitives, per the module header.
- `scripts/git-base.ts` supplies `gitEnvironment()`, used as the `env` for the `git ls-files` call.
- `tests/unit/scripts/repo-references.spec.ts` is the unit test for this module.

## Notes
- Tails are precomputed into a `Set` so the sweep (over a thousand tokens, each tried against many spellings) does one hash lookup per question instead of many `endsWith` comparisons.
- `.2brain/` is excluded from the tracked set because its mirror `<path>.md` pages would otherwise let a stale page vouch for a deleted source file.
- Bare `@alias` tokens must match whole, while wildcard aliases (`@/*`) match by prefix. This stops `@api` from claiming `@api-platform/core`.
- `claimsAPath` checks only the last segment for the filename test, so a suffix convention (a leading-dot name with several extensions) isn't mistaken for a file.
- `ALLOWED` is meant to carry an argument for each exemption. Paths with no reason to be absent should surface as findings.
- Aliases are read from `tsconfig.app.json` rather than copied, to avoid a stale second table.

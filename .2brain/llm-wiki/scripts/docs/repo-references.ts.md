---
source: scripts/docs/repo-references.ts
generated_at: 2026-12-15T05:14:48.828834+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/repo-references.ts

## Purpose
Shared primitives for deciding whether a path cited in prose (`docs/*.md`) or in a `.ts` comment still exists in the repo. It exists so `check-references.ts` and the `local/comment-links` lint rule agree on what counts as a real path. Caller-specific policies (VitePress `./relative` links, paired-repo tokens) stay with each caller.

## Key elements
- `ROOT`: the repo root, resolved from `import.meta.url` (ESM, so no `__dirname`).
- `ALLOWED`: list of `{ prefix, reason }` for paths that are legitimately absent from a clean checkout. These are mostly generated or run outputs such as `reports/*`, `dist/`, `node_modules/`, Cypress artefacts, `contracts/rest.generated/`, `.env` and `config.js`. Each entry must carry a reason.
- `allowed(token)`: true if the token ends in a generated-file suffix (`.generated.ts`), or matches an `ALLOWED` entry. A match is an exact match, a prefix match, or the token being a parent directory of an entry (so `reports` is covered).
- `NOT_A_PATH`: regex for characters that mark a span as prose, a glob, a type or a command (whitespace, quotes, brackets, `*`, `?`, `…` and others).
- `readAliases()`: reads path aliases from `tsconfig.app.json`, stripping `//` comment lines before `JSON.parse`. It returns `{ prefix, target }` pairs, e.g. `@/` → `src/`.
- `throughAliases(aliases, token)`: rewrites an `@alias/…` token to its real path. A token that doesn't start with `@` passes through unchanged, and an unclaimed `@scope/name` returns `undefined` (treated as an npm package).
- `trackedTargets(root)`: runs `git ls-files` and returns `targets`, a set of every path tail plus every directory and its tails, and `roots`, the set of actual top-level entries.
- `claimsAPath(roots, token)`: true if the last segment looks like a filename with a known extension, or the first segment is a real top-level entry.
- `resolves(targets, token)`: true if the token, with any of the `SPELLINGS` appended (extensions, an `index` file suffix, etc.), is a tail of something tracked.

## Relationships
- Imported by `scripts/docs/check-references.ts` and `scripts/eslint/comment-links.ts`, the two consumers named in the module doc.
- Uses `gitEnvironment()` from `scripts/git-base.ts` as the environment for the `git ls-files` call.
- Covered by `tests/unit/scripts/repo-references.spec.ts`.

## Notes
- `trackedTargets` excludes `.2brain/` (its mirror `.md` pages could otherwise vouch for deleted source files). It also skips files that git still lists but that no longer exist on disk.
- Tails are precomputed into a `Set` so the sweep does one hash lookup per candidate spelling, not repeated `endsWith` scans.
- `claimsAPath` tests only the last segment, so a suffix convention (a leading-dot name such as a Cypress `.cy.ts` suffix) isn't mistaken for a filename.
- Bare aliases (e.g. `@types`) must match the whole token, while wildcard aliases (`@/`) match by prefix. This stops `@api` from claiming `@api-platform/core`.
- The `ALLOWED` comment says an entry is "an argument, not a mute button": a path with no reason to be absent belongs in the findings.

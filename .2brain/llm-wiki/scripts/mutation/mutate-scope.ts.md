---
source: scripts/mutation/mutate-scope.ts
source_sha256: 45ac0caff56e0e06d74a71cf2524efec207fa1c8793c0fb4358ba6aab7bcdf06
context_sha256: c34445bdc37a57956d804e4595b5eecde7a7d8a64859912ae5a60abe22c4b22d
generated_at: 2026-12-19T04:27:50.976729+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/mutate-scope.ts

## Purpose
Computes the Stryker mutation-testing scope by reading the `mutate` globs from `stryker.config.json`, instead of keeping a hand-copied module list that could drift. It lists every mutable `.ts` file, gives a line count used to size shards, and offers helpers to test whether a file, or a diff's changed files, fall inside that scope.

## Key elements
- `isMutable(file, patterns?)` – Returns true if a repo-root-relative POSIX path matches at least one include glob and no `!`-prefixed exclude glob. It uses Node's `path.matchesGlob`, not Stryker's own matcher. `patterns` defaults to the config's `mutate` array, and tests can pass their own.
- `mutableFiles()` – Walks `src/` recursively, collects `.ts` files, converts them to repo-root-relative POSIX paths, and keeps those that pass `isMutable`.
- `lineCount(file)` – Counts non-blank lines in a file. It is a rough stand-in for Stryker's mutable-line notion, used to size shards.
- `changedMutable(changed, mutable)` – A pure set intersection of a diff's file list with the mutable list. It uses no git or filesystem access.
- `mutatePatterns()` (internal) – Reads and parses `stryker.config.json` on every call.
- `REPO_ROOT` (internal) – Resolved as two directories above this file.

## Relationships
- `scripts/mutation/run-diff.ts` – Uses `changedMutable` to stay thin around the diff-to-scope intersection, per the doc comment.
- `scripts/mutation/ci/cli.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` – These are graph neighbors of this file, so they presumably consume its exports, such as file lists and line counts for shard sizing. The file's own content doesn't show this.
- `tests/unit/scripts/mutation/mutate-scope.spec.ts` and `tests/unit/scripts/mutation/run-diff.spec.ts` – Unit tests. The `patterns` parameter on `isMutable` and the pure `changedMutable` exist so tests can supply plain inputs.

## Notes
- The config is re-read on every call, with no caching, because this runs as a short-lived CLI.
- Only `src/` is walked, so a pattern matching files outside `src/` never produces results from `mutableFiles()`.
- `changedMutable` filters against `mutableFiles()` output, not against the globs again. A file the diff names but the branch deleted therefore drops out without a separate existence check.
- Paths must be repo-root-relative with `/` separators. `mutableFiles` normalizes them from `path.sep`.

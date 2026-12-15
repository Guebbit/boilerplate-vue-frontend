---
source: tests/unit/scripts/audit/tier-parity.spec.ts
source_sha256: 8619e8d4a1f276c9cb59e302e4522304ada60c06cca8c603d691d29dd07e7229
context_sha256: 9cf06c560bffe230ef438680f0d3967af658cd27bb204fe6fa3bcf884b9b7ac5
generated_at: 2026-12-14T12:30:35.291864+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/tier-parity.spec.ts

## Purpose
Unit tests for the tier-parity audit (`scripts/audit/tier-parity/tier-parity.ts`). The audit compares tier branches of a git repo, ignoring `src/modules/`, counted prefixes and allow-listed paths. Each test builds a real throwaway git repo in the OS temp dir, so the tests exercise actual git behavior instead of mocks.

## Key elements
- `repo`: path of the temp repo for the current test. `beforeEach` creates it and `afterEach` deletes it.
- `git(...args)`: runs `git` in the repo with a fixed test identity and `gitEnvironment()`. Output is ignored.
- `commit(files)`: writes the given repo-relative files, then runs `git add .` and `git commit` on the current branch.
- `BASE`: a `TierParityConfig` with tiers `empty` and `core`, counted prefix `notes/`, and an empty allow-list. Cases spread it and add their own entries.
- Setup: the `empty` branch gets three files in the temp repo: a kernel file, a file under `src/modules/notes/`, and a file under `notes/`. The test then checks out a `core` branch from it.
- `describe('tierParity')` covers these cases:
  - A module-only change gives no unexplained files.
  - A changed shared file is listed as unexplained.
  - A file present in only one tier is listed.
  - A change under a counted prefix increments `counted` and is not listed.
  - An allow-list entry moves a difference into `allowed` and keeps its `reason`.
  - An entry written for a different tier pair (`between`) is not applied.
  - An entry that no difference needs is reported in `staleEntries`.
  - A missing tier branch makes `tierParity` throw.
- `describe('formatReport')`: checks that the output has a `## empty → core` heading and lists each unexplained file in backticks.
- `describe('loadConfig')`: loads the repo's real tier-parity config file, passed to `loadConfig` as a path relative to the working directory. It expects at least 2 tiers and a non-empty `reason` on every allow-list entry.

## Relationships
- Imports `tierParity`, `formatReport`, `loadConfig` and the `TierParityConfig` type from `scripts/audit/tier-parity/tier-parity.ts`, and tests all three functions.
- Imports `gitEnvironment` from `scripts/git-base.ts` and passes it as the `env` for the git commands it runs.

## Notes
- `tierParity` returns one report per tier pair after the first tier. The tests read `[report]`, the first report.
- The `loadConfig` test uses a path relative to the working directory, so it assumes the tests run from the repo root. It checks the real config, so it can fail when that file changes.

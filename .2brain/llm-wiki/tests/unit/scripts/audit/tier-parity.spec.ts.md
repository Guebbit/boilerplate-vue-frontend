---
source: tests/unit/scripts/audit/tier-parity.spec.ts
source_sha256: 8619e8d4a1f276c9cb59e302e4522304ada60c06cca8c603d691d29dd07e7229
context_sha256: 9cf06c560bffe230ef438680f0d3967af658cd27bb204fe6fa3bcf884b9b7ac5
generated_at: 2026-12-14T09:14:56.306897+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/tier-parity.spec.ts

## Purpose
Unit tests for the tier-parity audit (`scripts/audit/tier-parity/tier-parity.ts`). Each case builds a real throwaway git repo with an `empty` branch and a `core` branch. It checks that the audit reports differences between tier branches outside `src/modules/`, after removing counted prefixes and allow-listed entries.

## Key elements
- `repo`, `git(...)`, `commit(files)`: module-level state and helpers. `git` runs git in the temp repo with fixed user name and email and `gitEnvironment()`. `commit` writes files (creating directories as needed), then runs `git add .` and `git commit`.
- `BASE`: a `TierParityConfig` with tiers `empty` and `core`, counted prefix `notes/`, and an empty allow-list. Cases extend it with their own entries.
- `beforeEach` / `afterEach`: create a temp repo on branch `empty` with three fixture files (a kernel file under `src/kernel/`, a module file under `src/modules/notes/`, and a file under `notes/`), then check out branch `core`. The temp directory is removed afterwards.
- `describe('tierParity')` cases:
  - A change only under `src/modules/` yields no unexplained files.
  - A differing shared file, or a file only one tier has, appears in `unexplained`.
  - A change under a counted prefix increments `counted` and is not listed.
  - An allow-list entry for the `empty`/`core` pair moves the file into `allowed` and keeps its `reason`.
  - An entry written for a different pair (`core`/`shop`) does not apply.
  - An entry that no difference needs is reported in `staleEntries`.
  - A missing tier branch makes `tierParity` throw.
- `describe('formatReport')`: the output contains the `## empty → core` heading and the unexplained file in backticks.
- `describe('loadConfig')`: loads the real `scripts/audit/tier-parity/tier-parity.yaml`. It expects at least 2 tiers and a non-empty `reason` on every allow-list entry.

## Relationships
- `scripts/audit/tier-parity/tier-parity.ts`: the module under test. The file imports `tierParity`, `formatReport`, `loadConfig` and the `TierParityConfig` type from it.
- `scripts/git-base.ts`: provides `gitEnvironment()`, which supplies the environment for every git call in the test helper.

## Notes
- The tests use real git commands, not mocks, and a fresh temp repo per case.
- The `loadConfig` test reads the repo's actual YAML via a relative path, so it depends on the working directory being the repo root.
- Results are read with `const [report] = tierParity(...)`, so the first element is the `empty` → `core` pair.

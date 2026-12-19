---
source: tests/unit/scripts/audit/tier-parity.spec.ts
source_sha256: 8619e8d4a1f276c9cb59e302e4522304ada60c06cca8c603d691d29dd07e7229
context_sha256: a22751cf38690a098cf5f8f41a67daf49aa38f79aaff268958445b88a1b60e3f
generated_at: 2026-12-19T04:45:10.902791+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/tier-parity.spec.ts

## Purpose
Unit tests for the tier-parity audit (`scripts/audit/tier-parity/tier-parity.ts`). Each case builds a real throwaway git repo with an `empty` branch and a `core` branch. The tests check that differences between tier branches are reported correctly. Files outside `src/modules/` are compared, files under counted prefixes are only tallied, and allow-list entries explain differences.

## Key elements
- **`git(...args)`**: runs git in the temp repo with a fixed identity. It uses `gitEnvironment()` as the env and discards output.
- **`commit(files)`**: writes the given repo-relative files, creating directories as needed. It then stages them and commits on the current branch.
- **`BASE`**: a `TierParityConfig` with tiers `empty` and `core`, counted prefix `notes/`, and an empty allow-list. Cases extend it with their own entries.
- **`beforeEach` / `afterEach`**: create a temp repo and commit three fixture files on `empty`: a kernel file, a module file under `src/modules/notes/`, and a file under `notes/`. They then branch to `core`, and remove the repo after each case. The fixtures exist only in the temp repo, not in this repository.
- **`tierParity` tests**:
  - A change only under `src/modules/` yields nothing unexplained.
  - A differing shared file, or a file only one tier has, is listed as unexplained.
  - A change under a counted prefix increments `counted` and is not listed.
  - An allow-list entry for the `empty`/`core` pair moves the file to `allowed` and keeps its reason.
  - An entry written for a different pair does not apply.
  - An entry no difference needs any more is reported in `staleEntries`.
  - A missing tier branch makes it throw.
- **`formatReport` test**: the output contains the `## empty → core` heading and the unexplained file in backticks.
- **`loadConfig` test**: loads the real `scripts/audit/tier-parity/tier-parity.yaml`. It expects at least two tiers and a non-empty `reason` on every allow-list entry.

## Relationships
- Tests `tierParity`, `formatReport`, `loadConfig` and the `TierParityConfig` type from `scripts/audit/tier-parity/tier-parity.ts`.
- Imports `gitEnvironment` from `scripts/git-base.ts` so the test git calls use the same environment as the scripts.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a neighbor in the graph. This file does not import it or share code with it.

## Notes
- The `loadConfig` test reads the YAML by a relative path, so it depends on the working directory being the repo root.
- Tests use `report?.unexplained` on the first element of the `tierParity` result, which holds one report per adjacent tier pair.

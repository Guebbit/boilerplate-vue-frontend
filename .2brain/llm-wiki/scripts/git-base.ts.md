---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: d94c1a70c49a483f76ad6a43984810edc2241402660ec7aeed9e92d93db97a05
generated_at: 2026-12-14T09:42:09.240910+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose
Shared helper module for scripts that spawn a nested `git`. It provides a sanitized copy of the environment so a sandboxed child `git` isn't influenced by variables inherited from an outer git process (for example, when the script runs inside a git hook).

## Key elements
- `gitEnvironment(): NodeJS.ProcessEnv` — returns `process.env` with every variable whose name starts with `GIT_` removed.

## Relationships
The graph lists these files as neighbors: `scripts/audit/check-clean.ts`, `scripts/audit/tier-parity/tier-parity.ts`, `scripts/docs/check-references.ts`, `scripts/docs/repo-references.ts`, and the specs `tests/unit/scripts/git-base.spec.ts`, `check-clean.spec.ts`, `tier-parity.spec.ts` and `repo-references.spec.ts`. The file itself shows no imports. It is the shared helper for "every script that runs a nested `git`", so the neighbor scripts are presumably the consumers of `gitEnvironment`. `git-base.spec.ts` presumably tests it directly.

## Notes
- The reason for stripping `GIT_*`: a hook's `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` override `cwd` and point the nested `git` at the hook's own repo. `GIT_AUTHOR_*` and `GIT_COMMITTER_*` change the identity, and `GIT_CONFIG_*` injects settings.
- The filter is a plain prefix match on `GIT_`, not an explicit list of git's `--local-env-vars`.
- The doc comment says the same function also lives in the BE's `scripts/git-base.ts`. The two copies are duplicated, not shared, so a change here likely needs mirroring there.

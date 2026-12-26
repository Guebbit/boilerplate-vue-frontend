---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: 71ec54addb9b654f269505d436ac47160d1f262ec161cf84f75dfa748bf9bb75
generated_at: 2026-12-24T23:26:31.697536+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose
Shared helper for scripts that spawn a nested `git`. It supplies a sanitized environment so a nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from an outer process, such as a git hook.

## Key elements
- `gitEnvironment()`: returns a copy of `process.env` with every variable whose name starts with `GIT_` removed. The return type is `NodeJS.ProcessEnv`.

## Relationships
- The neighbors listed are the files related to it in the dependency graph. The file itself imports nothing, so I can't confirm from its content which of them call `gitEnvironment()` or how they use it.
- `tests/unit/scripts/git-base.spec.ts` is the unit test file for this module.
- The other neighbors (`scripts/audit/check-clean.ts`, `scripts/docs/check-references.ts`, `scripts/docs/repo-references.ts`, `scripts/mutation/ci/cli.ts`, and their specs) are linked via the graph. They are most plausibly the scripts that run nested `git`.

## Notes
- The filter removes all `GIT_*` variables, not just a fixed list. The doc comment gives the reasons:
  - `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` override `cwd` and point git at the hook's own repo.
  - `GIT_AUTHOR_*` and `GIT_COMMITTER_*` change the identity.
  - `GIT_CONFIG_*` injects settings.
- The comment says the same function also lives in the BE's `scripts/git-base.ts`. It's duplicated rather than shared, so keep the two copies in sync.

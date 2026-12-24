---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: 71ec54addb9b654f269505d436ac47160d1f262ec161cf84f75dfa748bf9bb75
generated_at: 2026-12-24T04:15:03.010355+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose
Shared helper for scripts that spawn a nested `git`. It provides a sanitized environment so the nested `git` isn't redirected, re-identified, or reconfigured by `GIT_*` variables inherited from an outer process (for example, a git hook).

## Key elements
- `gitEnvironment()` — returns `process.env` with every variable whose name starts with `GIT_` removed, typed as `NodeJS.ProcessEnv`.

## Relationships
- Used by the scripts in `scripts/audit/check-clean.ts`, `scripts/docs/check-references.ts`, `scripts/docs/repo-references.ts` and `scripts/mutation/ci/cli.ts`, which run nested `git` commands. This is inferred from the dependency graph, not from this file's content.
- Covered by `tests/unit/scripts/git-base.spec.ts`. `check-clean.spec.ts` and `repo-references.spec.ts` exercise it indirectly through their subjects.

## Notes
- The environment is filtered, not reset. Without the filter, a hook's `GIT_DIR`, `GIT_WORK_TREE` or `GIT_INDEX_FILE` would override `cwd` and point `git` at the hook's own repo. `GIT_AUTHOR_*` and `GIT_COMMITTER_*` would change the identity, and `GIT_CONFIG_*` would inject settings.
- The doc comment says the same function also lives in the BE's `scripts/git-base.ts`. The two copies are separate and need to be kept in sync by hand.

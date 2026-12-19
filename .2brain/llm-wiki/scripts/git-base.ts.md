---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: e685957642a96dd94b8aec975679a32832e74ef1d992f4dcd9aedafc89c21070
generated_at: 2026-12-19T06:03:17.449730+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose

Shared helper for every script that spawns a nested `git`. It builds a sanitized copy of the process environment, so a nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from an outer process such as a git hook.

## Key elements

- `gitEnvironment()` returns `process.env` with every variable whose name starts with `GIT_` removed. The result is a `NodeJS.ProcessEnv`, meant to be passed as the `env` of a child process.

## Relationships

The neighbors are the scripts that run a nested `git` and the specs that cover them. This file's content doesn't show how each one imports it.

- Likely consumers: `scripts/audit/check-clean.ts`, `scripts/audit/tier-parity/tier-parity.ts`, `scripts/docs/check-references.ts`, `scripts/docs/repo-references.ts` and `scripts/mutation/ci/cli.ts`.
- Tests: `tests/unit/scripts/git-base.spec.ts` covers this file directly. The `check-clean`, `tier-parity` and `repo-references` specs cover its consumers.

## Notes

- The stripped variables matter because a hook's `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` override `cwd` and point git at the hook's own repo. `GIT_AUTHOR_*` and `GIT_COMMITTER_*` change the commit identity. `GIT_CONFIG_*` injects settings.
- The same function exists in the BE's `scripts/git-base.ts`, so a change here probably needs mirroring there.
- The filter is by prefix, so it removes all `GIT_`-prefixed variables, not only git's documented `--local-env-vars` list.

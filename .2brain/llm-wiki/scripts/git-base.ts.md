---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: e685957642a96dd94b8aec975679a32832e74ef1d992f4dcd9aedafc89c21070
generated_at: 2026-12-19T04:25:12.394030+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose
Shared helper for scripts that spawn a nested `git`. It supplies a sanitized environment so the nested `git` isn't redirected or reconfigured by `GIT_*` variables inherited from the outer process (for example, when running inside a git hook).

## Key elements
- `gitEnvironment()` returns `process.env` with every variable whose name starts with `GIT_` removed. Use it as the `env` of a child `git` process.
  - `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` would override `cwd` and point git at the hook's own repo.
  - `GIT_AUTHOR_*` and `GIT_COMMITTER_*` would change the commit identity.
  - `GIT_CONFIG_*` would inject settings.

## Relationships
The neighbor list says these files are related through the dependency graph. The source shows no imports or callers, so the exact usage in each is not visible here.
- Likely consumers, as scripts that run nested `git`: `scripts/audit/check-clean.ts`, `scripts/audit/tier-parity/tier-parity.ts`, `scripts/docs/check-references.ts`, `scripts/docs/repo-references.ts` and `scripts/mutation/ci/cli.ts`.
- Tests: `tests/unit/scripts/git-base.spec.ts` covers this file directly. The `check-clean`, `tier-parity` and `repo-references` specs are also graph neighbors.

## Notes
- The doc comment says the same function exists in the BE's `scripts/git-base.ts`, so the two copies need to stay in sync.
- The filter is a plain `startsWith('GIT_')` check, so it removes all `GIT_*` variables, not only git's `--local-env-vars` list.

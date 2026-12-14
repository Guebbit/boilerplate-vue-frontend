---
source: scripts/git-base.ts
source_sha256: 45952eac02e06121d3c0538756f91441d3a8bfaf8ef39ce831b82771b0e29902
context_sha256: d94c1a70c49a483f76ad6a43984810edc2241402660ec7aeed9e92d93db97a05
generated_at: 2026-12-14T07:54:12.496969+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/git-base.ts

## Purpose
Shared helper for scripts that spawn a nested `git`. It provides a sanitized copy of the environment so the nested `git` isn't affected by `GIT_*` variables inherited from an outer git process, such as a hook.

## Key elements
- `gitEnvironment(): NodeJS.ProcessEnv` — returns `process.env` with every variable whose name starts with `GIT_` removed. Pass the result as the `env` of a child `git` process.

## Relationships
The neighbor list contains these consumers and tests. This file's content shows no imports or call sites, so the links below come from the dependency graph only.
- `scripts/audit/check-clean.ts`, `scripts/audit/tier-parity/tier-parity.ts`, `scripts/docs/check-references.ts` and `scripts/docs/repo-references.ts` are the scripts linked to it in the graph.
- `tests/unit/scripts/git-base.spec.ts` is the unit test for this file.
- `tests/unit/scripts/audit/check-clean.spec.ts`, `tests/unit/scripts/audit/tier-parity.spec.ts` and `tests/unit/scripts/repo-references.spec.ts` are linked to it through the scripts they test.

## Notes
- Filtering matters because the outer variables would otherwise redirect or alter the nested `git`:
  - `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` override `cwd` and point `git` at the hook's own repo.
  - `GIT_AUTHOR_*` and `GIT_COMMITTER_*` change the commit identity.
  - `GIT_CONFIG_*` injects settings.
- The doc comment says the same function also exists in the BE repo's `scripts/git-base.ts`. Keep the two in sync.

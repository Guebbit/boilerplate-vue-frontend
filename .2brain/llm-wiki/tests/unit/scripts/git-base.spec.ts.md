---
source: tests/unit/scripts/git-base.spec.ts
source_sha256: badc6c1fa66e3b440b0d2b3ff6210d160b20e1f720b0b8808cc712ccd70bfe6d
context_sha256: 9ae76959eb9f61d4b6dcbce6300843d6853e86186f4a4f55c53c6079f6f250b5
generated_at: 2026-12-14T09:22:31.466499+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/git-base.spec.ts

## Purpose
Vitest unit tests for `gitEnvironment()` from `scripts/git-base.ts`, which builds the environment that nested `git` invocations in scripts run under. The tests check that git-specific variables inherited from the parent process do not leak into those nested calls.

## Key elements
- `SANDBOX` — list of git variables that must never reach a nested call. It covers repository-local variables (`GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_COMMON_DIR`, `GIT_PREFIX`), identity and date variables (`GIT_AUTHOR_*`, `GIT_COMMITTER_*`), and injected-config variables (`GIT_CONFIG_PARAMETERS`, `GIT_CONFIG_COUNT`, `GIT_CONFIG_KEY_0`, `GIT_CONFIG_VALUE_0`).
- `afterEach` cleanup — deletes every `SANDBOX` variable, `GIT_EXEC_PATH` and `KEEP_ME` from `process.env`, so tests don't affect each other.
- Test 1: sets every `SANDBOX` variable, calls `gitEnvironment()`, and expects none of them in the result.
- Test 2: sets `GIT_EXEC_PATH` and `KEEP_ME`, then expects `GIT_EXEC_PATH` to be dropped and `KEEP_ME` to be preserved as `'1'`. This shows that all `GIT_*` variables are removed, not just the listed ones, and that unrelated variables pass through.

## Relationships
- Imports and tests `gitEnvironment` from `scripts/git-base.ts`, the only graph neighbor of this spec.

## Notes
- The `SANDBOX` list is described as the "documented minimum". The second test shows the actual behavior is broader, covering any `GIT_*` name.
- The tests mutate the global `process.env`, so the `afterEach` cleanup must list every variable a test sets. A new test that sets other variables needs to add them there.

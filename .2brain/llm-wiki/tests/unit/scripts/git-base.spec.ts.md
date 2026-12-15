---
source: tests/unit/scripts/git-base.spec.ts
source_sha256: badc6c1fa66e3b440b0d2b3ff6210d160b20e1f720b0b8808cc712ccd70bfe6d
context_sha256: 9ae76959eb9f61d4b6dcbce6300843d6853e86186f4a4f55c53c6079f6f250b5
generated_at: 2026-12-14T12:38:36.759981+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/git-base.spec.ts

## Purpose
Unit tests for `gitEnvironment()` from `scripts/git-base.ts`. They check that the environment handed to nested `git` calls in scripts doesn't carry over git-related variables from the parent process.

## Key elements
- **`SANDBOX`**: the documented minimum set of variables that must never reach a nested git call. It covers:
  - repository-local variables: `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_COMMON_DIR`, `GIT_PREFIX`
  - identity variables: `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME`, `GIT_COMMITTER_DATE`
  - injected-config variables: `GIT_CONFIG_PARAMETERS`, `GIT_CONFIG_COUNT`, `GIT_CONFIG_KEY_0`, `GIT_CONFIG_VALUE_0`
- **Test 1, "drops the repository-local, identity and injected-config variables"**: sets every `SANDBOX` name on `process.env`. It then asserts that none of them appear in the object `gitEnvironment()` returns.
- **Test 2, "drops any other GIT_* variable too, and keeps the rest"**: sets `GIT_EXEC_PATH` and `KEEP_ME`. It asserts that `GIT_EXEC_PATH` is gone from the result and that `KEEP_ME` is still `'1'`.
- **`afterEach`**: deletes all `SANDBOX` names, plus `GIT_EXEC_PATH` and `KEEP_ME`, from `process.env`.

## Relationships
- Imports `gitEnvironment` from `scripts/git-base.ts`. That is the only unit under test.

## Notes
- The tests mutate the real `process.env` and rely on `afterEach` to clean up. Any new variable a test sets must also be added to that cleanup list.
- Test 2 shows the rule is broader than the `SANDBOX` list. Any `GIT_*` variable is dropped, and non-git variables pass through.

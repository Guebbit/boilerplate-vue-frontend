---
source: tests/unit/scripts/audit/check-clean.spec.ts
source_sha256: 9d8a23c64418a52fa9ff67922dfeae6a5fe8b5ca59473bdb20f53127a41fd884
context_sha256: dd4508e844a4e74d2de19c944ddff21cb1812e19841b8f9581b406631ddef171
generated_at: 2026-12-14T09:13:50.356639+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/check-clean.spec.ts

## Purpose
Vitest suite for `scripts/audit/check-clean.ts`, the "tripwire" that detects whether an audit run wrote anything outside its own report folder. Each test builds a real temporary git repo, so the git views being snapshotted (working tree, refs, HEAD, stash, ignored files) are real rather than mocked.

## Key elements
- `RUN`: the run folder path (`tmp/reports/audit-2026-01-01-0000/spec-drift`) that is allowed to change.
- `repo`: path of a fresh temp repo, created in `beforeEach` (one commit, `.gitignore` covering `tmp/`, `openapi.yaml`, `*.generated.ts`, `node_modules/`) and deleted in `afterEach`.
- `git(...args)`: runs git in the temp repo with a fixed user identity and `gitEnvironment()`.
- `write(file, text)`: writes a file in the repo, creating its folder.
- `reportAfter(change)`: takes `snapshotRepo`, runs the change, takes another snapshot, and returns `diffSnapshots(before, after, RUN)`.
- Test cases cover the following:
  - **Not flagged:** no change; writes inside the run folder; changes under other ignored folders such as `node_modules`.
  - **Flagged:** edits to tracked files; new untracked files; a new branch (`refs/heads/sneaky`); a new commit (row starting `+ head:`); a stash (row starting `+ stash:`); rewritten gitignored outputs (`openapi.yaml`, `src/**/*.generated.ts`); a second edit to a file that was already dirty or untracked; changes to a different run folder under the report root.
  - **Snapshot naming:** `snapshotFile('run', '/be/slot-4')` differs from `snapshotFile('run', '/fe/slot-4')`.

## Relationships
- `scripts/audit/check-clean.ts`: the code under test. The spec uses `snapshotRepo`, `diffSnapshots` and `snapshotFile`.
- `scripts/git-base.ts`: provides `gitEnvironment()`, which supplies the environment for the spec's git subprocesses.

## Notes
- Assertions mostly check that the reported rows contain a path or ref, or start with a prefix such as `+ head:` or `+ stash:`, rather than matching exact output.
- Ignored generated files (`openapi.yaml`, `*.generated.ts`) are expected to be tracked despite being gitignored, while other ignored folders (`node_modules`) are not inspected. Other run folders under `tmp/reports` are also inspected.

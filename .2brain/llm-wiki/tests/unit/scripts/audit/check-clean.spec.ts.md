---
source: tests/unit/scripts/audit/check-clean.spec.ts
source_sha256: 9d8a23c64418a52fa9ff67922dfeae6a5fe8b5ca59473bdb20f53127a41fd884
context_sha256: dd4508e844a4e74d2de19c944ddff21cb1812e19841b8f9581b406631ddef171
generated_at: 2026-12-14T12:29:22.226785+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/check-clean.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/check-clean.ts`, the "tripwire" that detects whether an audit run wrote anything outside its own report folder. Each case builds a real temporary git repo, so the git views the tripwire reads are the real ones rather than mocks.

## Key elements
- `RUN` — constant run folder (`tmp/reports/audit-2026-01-01-0000/spec-drift`), relative to the repo root.
- `repo` — path of the temp repo, recreated per test.
- `git(...args)` — runs `git` in the temp repo with a fixed test identity and `gitEnvironment()` as the environment.
- `write(file, text = 'x')` — writes a repo-relative file, creating parent folders.
- `reportAfter(change)` — takes `snapshotRepo(repo)`, runs `change`, takes another snapshot, and returns `diffSnapshots(before, after, RUN)` (the reported rows).
- `beforeEach` / `afterEach` — create a temp repo on `main` with one commit (`a.txt`) and a `.gitignore` covering `tmp/`, `openapi.yaml`, `*.generated.ts` and `node_modules/`; remove it afterwards.

## Test cases
- **Reports nothing:** no change, and a file written inside the run folder.
- **Reports a change:**
  - Edit to a tracked file, new untracked file, new branch (`refs/heads/sneaky`), new commit (row starts with `+ head:`), and stash (row starts with `+ stash:`).
  - Rewrite of a gitignored `openapi.yaml`, and of a gitignored `*.generated.ts` file under `src` (the test uses a path under `src/app/`).
  - A second edit to a file that was already dirty, tracked or untracked.
  - A change in a different run folder under `tmp/reports`.
- **Ignores other ignored folders:** changes under `node_modules/` produce no rows.
- **Snapshot file names:** `snapshotFile('run', '/be/slot-4')` differs from `snapshotFile('run', '/fe/slot-4')`, so two repos with the same directory name don't collide.

## Relationships
- Imports `snapshotRepo`, `diffSnapshots` and `snapshotFile` from `scripts/audit/check-clean.ts`, the unit under test.
- Imports `gitEnvironment` from `scripts/git-base.ts` and uses it as the env for its own `git` calls.

## Notes
- Tests assert on row content with `toContain` or `startsWith`, not on the exact row format.
- The tripwire covers more than the working tree: it sees refs, HEAD, stashes and gitignored generated outputs. Only `tmp/reports` is scanned among ignored folders; other ignored folders like `node_modules` are not.

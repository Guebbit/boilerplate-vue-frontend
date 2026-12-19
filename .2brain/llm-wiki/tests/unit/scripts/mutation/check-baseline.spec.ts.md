---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
generated_at: 2026-12-19T04:46:39.056095+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec for the mutation baseline check CLI (`check-baseline.ts` under `scripts/mutation`). It runs the real script through the repo's `tsx` inside a throwaway temp directory, so the script's reads and writes (relative to the working directory) never touch the repo. It covers what happens when no baseline file exists and how `--diff` treats files the baseline doesn't record.

## Key elements
- `root`: repo root, resolved from `__dirname`. It locates the repo's `tsx` binary and the script.
- `scratch` and the `afterEach` hook: track the temp directories and delete them after each test.
- `runCheck(flags, recorded?, status)`: the test helper.
  - It creates a temp directory containing a one-file mutation report (`reports/mutation/mutation.json` inside that directory). The report lists one file with one mutant whose status is `Killed` (default) or `Survived`.
  - If `recorded` is given, it also writes a baseline JSON file (`mutation-baseline.json` in the temp directory) with those per-file scores and a `generatedAt` timestamp.
  - It runs the script with `spawnSync` and returns `{ result, baseline }`, where `baseline` is the baseline file's path.
- `describe('check-baseline with no baseline file')`:
  - A plain check exits 0 and does not create a baseline file.
  - `--update` exits 0 and creates the baseline file.
- `describe('check-baseline --diff')`:
  - With a baseline that records only a different file from the one in the report, a plain check exits 1 and `--diff` exits 0. So `--diff` lets an unrecorded file pass.
  - With a baseline score of 100 for the reported file and a `Survived` mutant, `--diff` still exits 1. So `--diff` still fails a file that fell below its baseline.

## Relationships
No graph neighbors are listed. The spec launches the script under test and the repo's `tsx` binary as a subprocess. It does not import them.

## Notes
- The tests check exit codes and whether the baseline file exists. They do not check stdout or stderr.
- The mutation report and baseline are minimal hand-written JSON. If the script's expected file format changes, the fixtures in `runCheck` must change too.
- The file paths in the fixtures are placeholders inside the temp directory, not files in the repo.

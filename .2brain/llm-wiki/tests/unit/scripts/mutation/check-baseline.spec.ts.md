---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
source_sha256: e10b6c15dbf89d32064e56eeca6aa617867c3d0c41bb5afbc88814024defe1ab
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:00:44.375593+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec for the mutation-baseline check CLI (`check-baseline.ts` under `scripts/mutation`). It covers what the script does when no baseline file exists, and how `--diff` treats files the baseline hasn't recorded or that have fallen below their baseline. The tests run the real entry point as a subprocess in a throwaway temp directory, so the repo is never modified.

## Key elements
- `root` — repo root, resolved from `__dirname`. It is used to find the script and the repo's own `tsx` executable.
- `scratch` / `afterEach` — tracks the temp directories and deletes them after each test.
- `runCheck(flags, recorded?, status?)` — the test helper. It does the following:
  - Creates a temp dir containing a one-file mutation report (`reports/mutation/mutation.json` inside it). The report has one file entry with one mutant whose status is `Killed` by default or `Survived`.
  - Writes a baseline JSON file (`mutation-baseline.json` in the temp dir) only when `recorded` (a map of file to score) is passed.
  - Runs the script with `tsx` via `spawnSync`, using the temp dir as `cwd`.
  - Returns the spawn `result` and the baseline file path.
- Test group `check-baseline with no baseline file`:
  - A plain check exits 0 and does not create a baseline.
  - `--update` exits 0 and creates the baseline file.
- Test group `check-baseline --diff`:
  - When the baseline records only a different file than the one in the report, a plain check exits 1. The same case with `--diff` exits 0.
  - With `--diff`, a file whose baseline is 100 and whose only mutant `Survived` still exits 1.

## Relationships
No graph neighbors. The spec depends on the `check-baseline.ts` script and the repo's `tsx` binary, which it runs by path rather than by import.

## Notes
- The script reads and writes relative to its working directory. That is why each case runs in a temp `cwd`.
- Results are judged only by exit status and by whether the baseline file exists. Output text is not checked.

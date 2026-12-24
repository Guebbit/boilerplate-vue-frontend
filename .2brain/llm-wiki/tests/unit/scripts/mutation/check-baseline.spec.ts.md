---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
source_sha256: e10b6c15dbf89d32064e56eeca6aa617867c3d0c41bb5afbc88814024defe1ab
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:32:56.002829+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec for the mutation `check-baseline` CLI script. It checks how the script behaves when a baseline file is missing, and how `--diff` treats files the baseline hasn't recorded. Each case runs the real script in a throwaway temp directory, so the repo is never touched.

## Key elements
- `root`: repo root, resolved four levels up from `__dirname`. Used to locate the repo's own `tsx` executable and the script under test.
- `scratch` / `afterEach`: tracks the temp directories each case creates and deletes them after the case.
- `runCheck(flags, recorded?, status)`: test helper that:
  - creates a temp directory containing a one-file mutation report. The report has one file, with one mutant whose status is `Killed` (the default) or `Survived`.
  - writes a baseline file with the `recorded` scores, but only if `recorded` is passed.
  - runs the script through `tsx` with `spawnSync`, using the temp directory as `cwd`.
  - returns the `spawnSync` result and the baseline file path.
- Test group `check-baseline with no baseline file`:
  - A plain check exits 0 and does not create a baseline file.
  - `--update` exits 0 and creates the baseline file.
- Test group `check-baseline --diff`:
  - With a baseline that records only a different file from the one in the report, a plain check exits 1 and `--diff` exits 0. So `--diff` lets files missing from the baseline pass.
  - With the report's file recorded at 100 and its mutant `Survived`, `--diff` still exits 1.

## Relationships
It has no graph neighbors. It runs the `check-baseline` script as a subprocess, using the repo's `tsx`, and only checks exit codes and whether the baseline file exists.

## Notes
- The script reads and writes relative to the working directory. That is why each test uses a fresh temp `cwd`.
- The tests spawn real processes, so they are slower than pure unit tests. They also need the repo's `tsx` to be installed.

---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
generated_at: 2026-12-19T06:45:38.442477+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec for the `scripts/mutation/check-baseline.ts` CLI. It runs the real script through the repo's own `tsx` inside a throwaway temp directory, because the script reads and writes relative to the working directory. Nothing in the repo is touched. It covers what the script does when no baseline file exists, and how `--diff` changes the pass/fail rules.

## Key elements
- `root`: the repo root, resolved from `__dirname`. It is used to locate the repo's `tsx` binary and the script.
- `scratch` and the `afterEach` hook: they track every temp directory created and delete them after each test.
- `runCheck(flags, recorded?, status)`: the test helper.
  - It creates a temp dir containing a mutation report at `reports/mutation/mutation.json` inside that dir. The report has one file entry, `src/a.ts`, with one mutant whose status is `Killed` (the default) or `Survived`.
  - If `recorded` is given, it also writes a `mutation-baseline.json` in the temp dir with those per-file scores.
  - It then spawns the script with the given flags and returns the `spawnSync` result plus the baseline path.
- Test group `check-baseline with no baseline file`:
  - A plain check exits 0 and does not create a baseline file.
  - `--update` exits 0 and creates the baseline file.
- Test group `check-baseline --diff`:
  - A file the baseline hasn't recorded makes a plain check exit 1. With `--diff` the same input exits 0.
  - A file that fell below its baseline still exits 1 under `--diff`. The test uses a recorded score of 100 and a `Survived` mutant.

## Relationships
No graph neighbors. The spec runs the script under test as a subprocess and does not import it.

## Notes
- The script is exercised as a black box, through exit status and file existence. Output text is not asserted.
- The tests depend on the repo's `tsx` being installed under the root `node_modules`.
- Each case spawns a new process, so these tests are slower than pure unit tests.
- The report and baseline paths mentioned above exist only inside the per-test temp directories, not in the repo.

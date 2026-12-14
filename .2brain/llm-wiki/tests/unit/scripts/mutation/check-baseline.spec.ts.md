---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
source_sha256: 538c0e03ad5972afec4cfbbd58ab6ea5bf16eee524ebdf88f51c3a7085263321
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:24:01.946506+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec covering how the mutation check script behaves when no baseline file exists. It runs the real CLI as a subprocess in a scratch temp directory, because the script reads and writes relative to the working directory. Nothing in the repo is touched.

## Key elements
- `root`: repo root, resolved four levels up from `__dirname`. It is used to locate the script under test and the repo's own `tsx` binary.
- `scratch` and `afterEach`: track the temp directories created during a test and remove them recursively after each case.
- `runCheck(...flags)`: helper that does the following:
  - Creates a temp directory under the OS tmpdir (`mutation-check-` prefix).
  - Writes a minimal one-file mutation report into the temp directory, holding a single `Killed` mutant.
  - Runs the script with `tsx` via `spawnSync`, passing the given flags, with that directory as `cwd`.
  - Returns the spawn `result` and the path where a baseline file would be written.
- Test `records nothing on a plain check`: with no flags, expects exit status 0 and no baseline file created.
- Test `records the first baseline under --update`: with `--update`, expects exit status 0 and a baseline file created.

## Relationships
None in the dependency graph. The only link is runtime: it spawns the script under test and `tsx` by path rather than importing them.

## Notes
- Tests are end-to-end at the process level. Only the exit status and whether the baseline file exists are asserted, not stdout or stderr.
- Running requires the repo's dependencies to be installed, since `tsx` is taken from there.

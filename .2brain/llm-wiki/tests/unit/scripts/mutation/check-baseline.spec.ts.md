---
source: tests/unit/scripts/mutation/check-baseline.spec.ts
source_sha256: 538c0e03ad5972afec4cfbbd58ab6ea5bf16eee524ebdf88f51c3a7085263321
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:40:11.076509+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/check-baseline.spec.ts

## Purpose
Vitest spec for the mutation baseline check script (`check-baseline.ts` under `scripts/mutation`). It checks what the script does when no baseline file exists. It runs the real CLI in a throwaway temp directory, so the repo is never touched. The script reads and writes relative to its working directory.

## Key elements
- `root`: repo root, resolved four levels up from `__dirname`. It is used to locate the script and the repo's own `tsx` binary.
- `scratch` and `afterEach`: track every temp directory created and delete them after each test.
- `runCheck(...flags)`: the test helper.
  - It creates a temp directory under the OS temp dir (prefix `mutation-check-`).
  - It writes a one-file mutation report into the temp directory, holding one `Killed` mutant.
  - It spawns the script with `tsx` via `spawnSync`, using the temp directory as `cwd` and passing any flags.
  - It returns the spawn result and the path where the baseline file would be.
- Test cases in `describe('check-baseline with no baseline file')`:
  - A plain check exits with status 0 and does not create a baseline file.
  - `--update` exits with status 0 and creates the baseline file.

## Relationships
No graph neighbors. The spec runs the script under test as a subprocess and does not import it.

## Notes
- The test depends on the repo's `tsx` binary being installed.
- The script is exercised through its real entry point, so only exit status and filesystem effects are asserted. Output (stdout/stderr) is not checked.

---
source: tests/unit/scripts/demo/scratch-directory.spec.ts
source_sha256: 47d3d387ce1f81d479179903620e98e6d5899cac685eec5c84cd97087bee4f1f
context_sha256: 26e10b90487f1cc2ff4f3a960e3ed20fd479026a95b8fead127befd084b76480
generated_at: 2026-12-14T09:16:04.384439+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/demo/scratch-directory.spec.ts

## Purpose
Vitest unit tests for `scripts/demo/scratch-directory.ts`, which provides the scratch directory a spawned demo backend writes its Mongo data under. The tests pin down four properties: the directory exists on disk outside `os.tmpdir()`, its path is short enough for the Unix socket `tsx` opens under it, removing it deletes everything a killed mongod left inside, and creating one sweeps up directories from earlier runs that were killed before cleaning up.

## Key elements
- `deadPid()` — helper that spawns a trivial `node -e ''` child with `spawnSync` and returns its pid as a string. Because `spawnSync` waits for the child, the pid is released, so it is a reliably dead pid.
- Test "creates a short, per-process directory…" — asserts the directory exists, starts with the `.cache` directory under `os.homedir()`, is not under `os.tmpdir()`, is under 70 characters, and has `process.pid` as its basename.
- Test "removes the directory with whatever a killed mongod left in it" — plants `mongo-mem-abc123/WiredTiger.lock` inside the directory, calls `removeDemoScratchDirectory`, and expects the whole directory to be gone.
- Test "tolerates a directory that is already gone" — `removeDemoScratchDirectory` on a nonexistent path must not throw.
- Test "sweeps the scratch of a run that is no longer running…" — creates a directory named after a dead pid (containing a `mongo-mem-dead` subdirectory) and a sibling named `not-a-pid`. A second `createDemoScratchDirectory()` call must return the same own directory, delete the dead-pid directory, and leave both the own directory and the `not-a-pid` directory in place.

## Relationships
Imports `createDemoScratchDirectory` and `removeDemoScratchDirectory` from `scripts/demo/scratch-directory.ts`, the only module under test. The tests treat creation as the point where stale directories are swept.

## Notes
- The 70-character cap is derived from the 108-byte Unix socket path limit that applies to the socket `tsx` opens under `TMPDIR`.
- Tests create real directories under the user's home cache directory, not a mocked filesystem. Each test cleans up in `finally` blocks, including removing the `not-a-pid` directory by hand.
- Only directories whose names are pids are eligible for sweeping. A non-pid name is deliberately left untouched.

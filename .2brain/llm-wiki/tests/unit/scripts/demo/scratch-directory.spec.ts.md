---
source: tests/unit/scripts/demo/scratch-directory.spec.ts
source_sha256: 47d3d387ce1f81d479179903620e98e6d5899cac685eec5c84cd97087bee4f1f
context_sha256: 26e10b90487f1cc2ff4f3a960e3ed20fd479026a95b8fead127befd084b76480
generated_at: 2026-12-14T12:31:51.154798+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/demo/scratch-directory.spec.ts

## Purpose
Unit tests for `scripts/demo/scratch-directory.ts`, which provides the scratch directory a spawned demo backend writes its Mongo data under. The tests pin four properties: the directory exists on disk and not under `os.tmpdir()` (a tmpfs the module is meant to keep clear), its path is short enough for the Unix socket `tsx` opens beneath it, removing it takes everything a killed mongod left inside, and creating one reclaims what earlier killed runs left behind.

## Key elements
- `deadPid()` — test helper. Runs a trivial `node -e ''` child via `spawnSync` and returns its pid as a string. `spawnSync` waits for the child, so the pid is released and not a zombie that still answers signal 0.
- Test "creates a short, per-process directory…" — checks that the directory from `createDemoScratchDirectory()` exists and is under the user's cache directory (the `.cache` folder inside `os.homedir()`). It also checks that it is not under `os.tmpdir()`, that its length is under 70 characters (socket paths are capped at 108 bytes), and that its basename is `process.pid`.
- Test "removes the directory with whatever a killed mongod left in it" — plants `mongo-mem-abc123/WiredTiger.lock` inside the directory, then checks that `removeDemoScratchDirectory` deletes the whole tree.
- Test "tolerates a directory that is already gone" — `removeDemoScratchDirectory` on a nonexistent path must not throw.
- Test "sweeps the scratch of a run that is no longer running, and keeps a live one" — creates a dead-pid directory containing mongod-like data and a `not-a-pid` directory beside the run's own. It then calls `createDemoScratchDirectory()` again and expects:
  - the same path back;
  - the dead-pid directory removed;
  - the run's own directory and the `not-a-pid` directory kept.

## Relationships
- Imports `createDemoScratchDirectory` and `removeDemoScratchDirectory` from `scripts/demo/scratch-directory.ts`, the only module under test. It uses real filesystem and process calls, with no mocks.

## Notes
- The tests touch the real user cache location under the home directory, not a sandbox. The sweep test creates entries as siblings of the run's own directory, so it relies on `finally` blocks to remove `foreign` and `own`.
- Sweeping is triggered by calling `createDemoScratchDirectory()` itself. Calling it twice in one process returns the same per-pid path.
- Only directories whose names are pids of non-running processes are swept. Other names are left alone.

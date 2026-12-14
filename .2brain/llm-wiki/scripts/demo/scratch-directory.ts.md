---
source: scripts/demo/scratch-directory.ts
source_sha256: fbbba1643c6937a7f30fa99666e105463916f5c08e0bde26504452648099c77b
context_sha256: 7c7ddbb22933b553fb90d7b002c5daffad7175e7a0c9389d649113d9c9f374d0
generated_at: 2026-12-14T07:45:09.913481+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/demo/scratch-directory.ts

## Purpose
Provides a disk-backed per-run scratch directory to use as `TMPDIR` for the demo backends this repo spawns. `mongodb-memory-server` writes its data under `os.tmpdir()` (a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`. Killed backends leave ~200 MB behind each time, eventually filling `/tmp` and making the next backend fail on boot with an obscure mongod `fassert`. This file moves that data to a directory under the user's home cache and reclaims leaked directories.

## Key elements
- `CACHE_ROOT` (private) — `boilerplate-vue-frontend-demo` under the `.cache` directory in the user's home; the parent of all scratch directories.
- `isProcessAlive(pid)` (private) — tests liveness with `process.kill(pid, 0)`. `EPERM` counts as alive (a recycled pid owned by someone else), so a live backend's scratch is never deleted.
- `sweepAbandonedScratchDirectories()` (private) — lists `CACHE_ROOT`, and for each entry named as a positive integer pid whose process is not alive, removes it. Non-pid names are left alone. A missing root is silently ignored.
- `createDemoScratchDirectory()` (exported) — sweeps abandoned directories, then creates `CACHE_ROOT/<process.pid>` (recursive `mkdir`) and returns its path, to be passed as `TMPDIR` to the backend.
- `removeDemoScratchDirectory(directory)` (exported) — best-effort, synchronous `rmSync` (recursive, forced) that swallows errors. It is synchronous because it runs from `process.on('exit')`.

## Relationships
- Neighbors `scripts/demo/run-backend.ts` and `scripts/e2e/run-shards.ts` sit alongside this file in the dependency graph. The file's header describes callers that spawn backends, including the shard runner that sends SIGTERM, so they are the likely consumers of the two exports. The file itself shows no imports from them.
- `tests/unit/scripts/demo/scratch-directory.spec.ts` is the unit test for this module.

## Notes
- The directory is named after the creator's pid, which is what lets later runs decide whether it is abandoned. Cleanup on exit does not survive `SIGKILL`; the sweep at the next `createDemoScratchDirectory()` call is what bounds a leak.
- The path is deliberately short. `TMPDIR` is also where `tsx` opens its IPC socket, and Unix socket paths are capped at 108 bytes. A cache root nested inside the repo's dependencies directory exceeded that and caused `listen EINVAL`.
- The scratch directory lives outside the repo, in the user's home cache.
- Removal failures (e.g. files still held by a dying process) are ignored.

---
source: scripts/demo/scratch-directory.ts
source_sha256: fbbba1643c6937a7f30fa99666e105463916f5c08e0bde26504452648099c77b
context_sha256: 393eb650cdaf6a5d31295ad7af2e60c8ee27696231381010f3b8350a69cca084
generated_at: 2026-12-14T09:32:50.830013+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/demo/scratch-directory.ts

## Purpose
Provides a disk-backed, per-run scratch directory to use as `TMPDIR` for demo backends this repo spawns. `mongodb-memory-server` writes data under `os.tmpdir()` (often a small RAM-backed tmpfs) and only cleans up on a graceful `stop()`, so killed backends leak ~200 MB each and eventually fill `/tmp`. This module moves that data to the user's cache directory and reclaims leaked directories from dead runs.

## Key elements
- `CACHE_ROOT` (private): a `boilerplate-vue-frontend-demo` folder under the `.cache` directory in the user's home, the parent of all scratch directories. Kept short on purpose.
- `isProcessAlive(pid)` (private): Uses `process.kill(pid, 0)`. `EPERM` counts as alive, so a recycled pid belonging to another user is never treated as dead.
- `sweepAbandonedScratchDirectories()` (private): Lists `CACHE_ROOT` and removes entries named after a pid that is no longer alive. Entries that aren't positive integers are ignored. A missing root is not an error.
- `createDemoScratchDirectory()` (exported): Sweeps abandoned directories, then creates `CACHE_ROOT/<process.pid>` (recursive) and returns its absolute path, to be passed as `TMPDIR` to the backend.
- `removeDemoScratchDirectory(directory)` (exported): Synchronous, best-effort `rmSync` (recursive, forced) that swallows errors. It is synchronous because it runs from `process.on('exit')`.

## Relationships
- `scripts/demo/run-backend.ts` and `scripts/e2e/run-shards.ts` are the neighbors in the graph that start backends, and are the likely consumers of the two exported functions. This file's header refers to the shard runner's SIGTERM.
- `tests/unit/scripts/demo/scratch-directory.spec.ts` is the unit test for this module.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is linked in the dependency graph, but nothing in this file shows how it relates.

## Notes
- The path must stay short. `TMPDIR` is also where `tsx` opens its IPC socket, and Unix socket paths are capped at 108 bytes. A root nested deep inside `node_modules` caused `listen EINVAL`.
- Cleanup relies on the creating process removing its own directory. `SIGKILL` can't be handled, so the sweep on the next `createDemoScratchDirectory()` call is what bounds the leak.
- The directory is named after `process.pid`, so the sweep trusts that every numeric entry under `CACHE_ROOT` was created by this module.
- Treating a possibly-dead run as alive only delays its cleanup. Deleting the scratch of a live backend would be worse, so the liveness check errs toward "alive".

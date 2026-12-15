---
source: scripts/e2e/shard-process.ts
source_sha256: 9323052984298832ca19a4bc113c91059c2408be26388b7aab69482d2efa59d3
context_sha256: f960db014783e87591741bb4f793cb1343bb55ec2ab9b9f8533787c294301692
generated_at: 2026-12-14T09:37:17.818125+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-process.ts

## Purpose
Runs a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once left the gate stuck for over an hour. The child is spawned in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.

## Key elements
- `WatchedResult` (interface): how a process ended. It has `code` (`null` if a signal ended it), `signal`, `hung` (true if the watchdog killed it for silence), and `output` (combined stdout and stderr).
- `runWatched(command, commandArguments, options)`: spawns the command with `detached: true` and `stdio: ['ignore', 'pipe', 'pipe']`.
  - `options` takes `cwd`, `env` and `quietMs` (the longest allowed silence).
  - It buffers all output and records the time of the last chunk.
  - A watchdog interval sets `hung = true` and SIGKILLs the process group once silence exceeds `quietMs`.
  - It returns a Promise that never rejects. It resolves on `close` with the code, signal, `hung` flag and output.
  - On a spawn `error` it resolves with `code: 1` and appends the error text to the output.
- `liveGroups` (module-private): the set of pids of process groups still running.
- `killGroup(pid)` (module-private): sends SIGKILL to `-pid`, the whole group, and ignores errors if the group is already gone.
- A `process.on('exit')` handler kills every group still in `liveGroups`, so the runner's own exit takes the children down.

## Relationships
- `scripts/e2e/run-shards.ts` is the runner that consumes this module to run each shard. This page does not show how it calls `runWatched`.
- `tests/unit/scripts/e2e/shard-process.spec.ts` is the unit test for this module.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not import or use it.

## Notes
- The watchdog polls every `max(50, min(15000, quietMs / 4))` ms. A hang is therefore detected up to roughly a quarter-window after `quietMs` elapses, not at exactly `quietMs`.
- Any stdout or stderr output resets the silence timer. Stdin is ignored.
- Killing uses SIGKILL with no graceful shutdown. `hung` is the reliable way to tell a watchdog kill from a normal exit, since a killed process reports `code: null` and `signal: 'SIGKILL'`.
- If `pid` is undefined (spawn failure), the process is not tracked and the watchdog never kills.

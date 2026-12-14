---
source: scripts/e2e/shard-process.ts
source_sha256: 9323052984298832ca19a4bc113c91059c2408be26388b7aab69482d2efa59d3
context_sha256: f960db014783e87591741bb4f793cb1343bb55ec2ab9b9f8533787c294301692
generated_at: 2026-12-14T07:49:36.397090+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-process.ts

## Purpose
Spawns a single E2E shard's process under a no-progress watchdog. It exists because a hung Cypress prints nothing and never exits, which once stalled the gate for over an hour. The child runs in its own process group so a kill reaches Cypress and the browser, not just the `npx` wrapper.

## Key elements
- `WatchedResult` (interface): how a process ended.
  - `code`: exit code, or `null` if a signal ended it.
  - `signal`: the ending signal, if any.
  - `hung`: whether the watchdog killed it for silence.
  - `output`: all stdout and stderr, combined.
- `runWatched(command, commandArguments, options)`: spawns the command with `detached: true`, `stdio: ['ignore', 'pipe', 'pipe']` and the given `cwd` and `env`.
  - It collects output and records the time of the last chunk.
  - An interval check SIGKILLs the whole group once silence exceeds `options.quietMs`, and sets `hung = true`.
  - It returns a promise that never rejects.
- `killGroup(pid)` (internal): sends `SIGKILL` to `-pid`, which is the whole process group. It ignores errors if the group is already gone.
- `liveGroups` (internal): the set of running group-leader pids. A `process.on('exit')` handler kills every group still in it when the runner exits.

## Relationships
- `scripts/e2e/run-shards.ts` is the runner this module serves; it uses `runWatched` to launch each shard.
- `tests/unit/scripts/e2e/shard-process.spec.ts` is the unit test for this module.
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but this file does not import or use it.

## Notes
- The watchdog interval is `max(50, min(15000, quietMs / 4))` ms. The kill can therefore land up to about a quarter-window after the limit is crossed.
- Any stdout or stderr chunk resets the silence timer, so a process that keeps printing is never treated as hung.
- On a spawn `error` event, the promise resolves with `code: 1`, `signal: null`, and the error string appended to `output`.
- The kill is always `SIGKILL`, with no graceful shutdown.
- The `exit` handler only runs on a normal Node exit. Because the child is detached, a runner that dies without an `exit` event (for example, from an uncaught signal) can leave orphaned groups.
- stdin is ignored (`'ignore'`).

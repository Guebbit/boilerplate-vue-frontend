---
source: tests/unit/scripts/e2e/shard-process.spec.ts
source_sha256: e7788348312c27fb3ddc85e569afc2af7547a7d5b65ec8a39851295f625cd5b6
context_sha256: c63bfba15a1d86ebf60c2be47135bf28ba8539c013920efe8e177856a596bb01
generated_at: 2026-12-14T09:19:09.187431+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-process.spec.ts

## Purpose
Vitest unit tests for the `runWatched` watchdog in `scripts/e2e/shard-process.ts`. The tests use `node -e` scripts as stand-ins for Cypress: one that sleeps forever and one that prints and exits. This shows that a silent process gets killed and that a chatty or exiting process is left alone.

## Key elements
- `fakeCypress(code, quietMs)`: local helper that calls `runWatched(process.execPath, ['-e', code], { cwd, env, quietMs })`, so the fake Cypress is a Node one-liner run under a given quiet window.
- Test "kills a process that prints nothing…": runs `setInterval(() => {}, 1000)` with a 400 ms quiet window. It expects `hung: true`, `signal: 'SIGKILL'`, and completion in under 10 s. It then passes the result to `judgeShard` (with `quietMinutes: 10, assigned: 1, ran: 0`) and expects `ok: false` with a `reason` starting `HUNG`.
- Test "lets a process that keeps printing outlive the quiet window": prints a counter every 100 ms for about 0.9 s under a 600 ms quiet window. It expects `code: 0`, `signal: null`, `hung: false`, and output containing `8`.
- Test "reports a non-zero exit with its output": writes `boom` to stderr and exits with code 3 under a 5000 ms window. It expects `code: 3`, `hung: false`, and `output` containing `boom`.

## Relationships
- `scripts/e2e/shard-process.ts`: provides `runWatched`, the code under test. The tests rely on its result having `code`, `signal`, `hung` and `output`, and on it killing a silent process with `SIGKILL`. The output field appears to cover stderr too.
- `scripts/e2e/shard-verdict.ts`: provides `judgeShard`. The first test spreads the `runWatched` result into `judgeShard` to check that a hang is classified as a failing `HUNG` verdict.

## Notes
- The quiet window is based on output activity rather than total runtime. A process that prints at least once per window survives even when its total runtime exceeds the window.
- The timings (400 ms and 600 ms windows, 100 ms print interval) are small, so the tests depend on real time and could be sensitive to a loaded machine.

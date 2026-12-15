---
source: tests/unit/scripts/e2e/shard-process.spec.ts
source_sha256: e7788348312c27fb3ddc85e569afc2af7547a7d5b65ec8a39851295f625cd5b6
context_sha256: c63bfba15a1d86ebf60c2be47135bf28ba8539c013920efe8e177856a596bb01
generated_at: 2026-12-14T12:35:14.714407+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-process.spec.ts

## Purpose
Vitest unit tests for the `runWatched` watchdog in `scripts/e2e/shard-process.ts`. Instead of a real Cypress, they spawn `node -e <code>` as a stand-in. One stand-in sleeps forever and one prints and exits. This shows the watchdog kills a silent process and leaves a chatty or exiting one alone.

## Key elements
- `fakeCypress(code, quietMs)`: a local helper. It calls `runWatched(process.execPath, ['-e', code], { cwd: process.cwd(), env: process.env, quietMs })`.
- Test "kills a process that prints nothing…": runs `setInterval(() => {}, 1000)` with a 400 ms quiet window.
  - It expects `hung: true` and `signal: 'SIGKILL'`.
  - It expects the call to finish in under 10 s.
  - It feeds the result into `judgeShard` (with `quietMinutes: 10`, `assigned: 1`, `ran: 0`). It expects `ok: false` and a `reason` that starts with `HUNG`.
- Test "lets a process that keeps printing outlive the quiet window": prints a counter every 100 ms, nine times, with a 600 ms window. It expects `code: 0`, `signal: null`, `hung: false`, and output containing `8`.
- Test "reports a non-zero exit with its output": writes `boom` to stderr and exits with code 3, with a 5000 ms window. It expects `code: 3`, `hung: false`, and output containing `boom`.

## Relationships
- `scripts/e2e/shard-process.ts`: provides `runWatched`, the code under test. The tests rely on its result having `code`, `signal`, `hung` and `output`. It captures stderr in `output` and kills with `SIGKILL` after the quiet window.
- `scripts/e2e/shard-verdict.ts`: provides `judgeShard`. Only the hang test uses it. It takes the `runWatched` result plus `quietMinutes`, `assigned` and `ran`, and the test checks that a hung result gives a failing verdict starting with `HUNG`.

## Notes
- The tests use real timers and real child processes, so they depend on wall-clock timing. The "keeps printing" test has a 100 ms print interval against a 600 ms window.
- The `quietMs` values (400, 600, 5000) are milliseconds. `judgeShard` takes `quietMinutes`, which is a separate unit.

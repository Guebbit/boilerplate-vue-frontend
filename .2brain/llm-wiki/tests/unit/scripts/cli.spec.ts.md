---
source: tests/unit/scripts/cli.spec.ts
source_sha256: 73b7af2806ad56a0a2f105e933a882918f77f038a55e2527e5a781feca49626e
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-24T23:59:00.229232+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/cli.spec.ts

## Purpose
Vitest unit tests for the script command-line helpers in `scripts/cli.ts`. These helpers read switches and values from `process.argv`. The helpers are meant to be lenient, so a flag a script doesn't know (one npm adds, or one from a sibling script) never causes a throw. The tests pin down that behavior.

## Key elements
- `startedWith(...rest)`: test helper that sets `process.argv` to `['node', <script name>, ...rest]`.
- `afterEach` hook: restores the original `process.argv` captured at module load.
- `describe('hasFlag')`: checks the following cases.
  - A present switch returns true.
  - An absent switch returns false.
  - The switch is found among positionals and unknown flags (`--unknown=1`).
  - A valued flag with a different name (`--only=shard-03`) is not mistaken for the switch.
- `describe('flagValue')`: checks the following cases.
  - It reads both `--limit 2` and `--limit=3`.
  - It returns `undefined` when the flag is absent.
- `describe('requiredPath')`: checks the following cases.
  - A relative value is resolved against the given root with `path.resolve`.
  - Both `--out x` and `--in=<value>` spellings work.
  - When the flag is missing, it logs `Missing required argument: --out <path>` via `console.error` and calls `process.exit(1)`.

## Relationships
- Imports `hasFlag`, `flagValue` and `requiredPath` from `scripts/cli.ts`, which is the only module under test.

## Notes
- The missing-flag test spies on `process.exit` and makes it throw `Error('exit')`, so the test can assert on the exit without terminating the runner. It restores both spies by hand (`mockRestore`) at the end of the test. If an assertion fails first, the restores are skipped.
- `process.argv` is replaced wholesale per test rather than mutated, and is restored after each test.

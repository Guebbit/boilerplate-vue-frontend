---
source: tests/unit/scripts/cli.spec.ts
source_sha256: 73b7af2806ad56a0a2f105e933a882918f77f038a55e2527e5a781feca49626e
context_sha256: 3e329361d3f0c4b5be7e634db3ce9be5efc4b7f8ac1766f4d0dc9107669589aa
generated_at: 2026-12-14T09:15:13.839176+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/cli.spec.ts

## Purpose
Vitest unit tests for the script command-line helpers in `scripts/cli.ts`. These helpers read switches and values from `process.argv`, and they are lenient: a flag the script does not know about (for example one added by npm, or one meant for a sibling script) must not cause an error.

## Key elements
- `startedWith(...rest)`: test helper that sets `process.argv` to `['node', <placeholder script name>, ...rest]`, simulating a script launch. The second entry is just a stand-in, not a real file.
- `afterEach` hook: restores the original `process.argv` saved at module load.
- `describe('hasFlag')`: checks that a switch is detected when present and not detected when absent. Also checks that it is found among positionals and unknown flags (`--unknown=1`), and that a valued flag with a different name (`--only=shard-03`) is not mistaken for the switch `force`.
- `describe('flagValue')`: checks that both `--flag value` and `--flag=value` forms are read, and that `undefined` is returned when the flag is absent.
- `describe('requiredPath')`:
  - A relative value is resolved against the given root with `path.resolve`.
  - The `--flag=value` spelling is also supported.
  - When the flag is missing, it calls `console.error('Missing required argument: --out <path>')` and then `process.exit(1)`.

## Relationships
- Imports `hasFlag`, `flagValue` and `requiredPath` from `scripts/cli.ts`, which is the only module under test.

## Notes
- The missing-flag test mocks `process.exit` to throw `Error('exit')`, so the call can be asserted with `toThrow`. It also mocks `console.error` to silence and capture the usage line. Both spies are restored manually with `mockRestore()` at the end of the test, not in `afterEach`.
- Tests change global `process.argv` directly, so they rely on the `afterEach` reset to stay isolated from each other.

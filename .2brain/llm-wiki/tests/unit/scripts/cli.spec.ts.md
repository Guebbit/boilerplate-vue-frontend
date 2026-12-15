---
source: tests/unit/scripts/cli.spec.ts
generated_at: 2026-12-14T12:30:55.133839+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/cli.spec.ts

## Purpose
Vitest unit tests for the script command-line helpers in `scripts/cli.ts`. These helpers read switches and values from `process.argv`. They are meant to be lenient, so unknown flags, such as ones npm adds or ones belonging to a sibling script, never cause a throw.

## Key elements
- `startedWith(...rest)`: test helper that sets `process.argv` to `['node', 'script.ts', ...rest]`, simulating a script started with those arguments.
- `afterEach`: restores the original `process.argv`, saved at module load.
- `describe('hasFlag')`: checks that the function:
  - returns true when the switch is present.
  - returns false when it is absent.
  - finds the switch among positionals and unknown flags (a positional, `--unknown=1` and `--dry-run`).
  - does not confuse a valued flag of another name, such as `--only=shard-03`, with the switch `force`.
- `describe('flagValue')`: checks that the function:
  - reads both `--flag value` and `--flag=value`.
  - returns `undefined` when the flag is absent.
- `describe('requiredPath')`: checks that the function:
  - resolves a relative value against the given root with `path.resolve`.
  - accepts the `--flag=value` spelling.
  - when the flag is missing, calls `process.exit(1)` and logs `Missing required argument: --out <path>` through `console.error`.

## Relationships
- Imports `hasFlag`, `flagValue` and `requiredPath` from `scripts/cli.ts`, which is the only module under test.

## Notes
- The missing-flag test spies on `console.error` and `process.exit`. The `process.exit` mock throws `Error('exit')` so execution stops, and the test asserts on that throw. Both spies are restored manually with `mockRestore()` at the end of the test. If an assertion fails before then, they are not restored.
- Tests mutate global `process.argv`. They depend on the `afterEach` reset for isolation.

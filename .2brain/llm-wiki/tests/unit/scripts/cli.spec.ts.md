---
source: tests/unit/scripts/cli.spec.ts
generated_at: 2026-12-19T06:43:27.428058+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/cli.spec.ts

## Purpose
Vitest unit tests for the script command-line helpers in `scripts/cli.ts`. These helpers read switches and values from `process.argv` and are intentionally lenient, so unknown flags (added by npm or by sibling scripts) never cause errors.

## Key elements
- `startedWith(...rest)`: test helper that sets `process.argv` to `['node', 'script.ts', ...rest]`. `script.ts` is only a placeholder script name inside the fake argument list, not a real file.
- `afterEach`: restores the original `process.argv` saved at module load.
- `describe('hasFlag')`: checks that:
  - a present switch returns true and an absent one returns false;
  - a switch is found among positionals and unknown flags;
  - a valued flag with a different name (`--only=shard-03`) is not mistaken for the switch.
- `describe('flagValue')`: checks that both `--flag value` and `--flag=value` are read, and that an absent flag gives `undefined`.
- `describe('requiredPath')`: checks that:
  - a relative value is resolved against the given root with `path.resolve`;
  - the `--flag=value` form also works;
  - a missing flag logs `Missing required argument: --out <path>` via `console.error` and calls `process.exit(1)`.

## Relationships
- Imports `hasFlag`, `flagValue` and `requiredPath` from `scripts/cli.ts`. That module is the only code under test.

## Notes
- The missing-flag test spies on `console.error` and mocks `process.exit` to throw `Error('exit')`, so the call can be asserted with `toThrow`. It restores both spies by hand at the end of the test. If an assertion fails first, the restore lines are skipped.
- Tests change global `process.argv`, so they depend on the `afterEach` reset.

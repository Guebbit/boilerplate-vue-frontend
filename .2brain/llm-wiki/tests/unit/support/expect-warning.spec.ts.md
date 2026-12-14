---
source: tests/unit/support/expect-warning.spec.ts
source_sha256: 5f2fd7e056338f5d1d16d6985a10cb3768a0366432ca29bf06483bb343aa72bb
context_sha256: 4a4977a671f3780cddee406dfefea1ce51c8cfd1be13027d93a711e09b0c2de9
generated_at: 2026-12-14T09:25:40.267803+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/expect-warning.spec.ts

## Purpose
Unit tests for the warning watcher in `tests/support/unit/expect-warning.ts`, which fails a test when an undeclared `[Vue warn]` is logged. Each case drives a watcher against a fake console rather than the real one (which the setup file already watches), so a failure here points at the watcher and not at a leak from the harness.

## Key elements
- `watched()`: helper that builds a fake console with `vi.fn()` spies for `warn` and `error`, wraps it with `createWarningWatcher`, calls `start()`, and returns `{ target, original, watcher }`.
- `describe('createWarningWatcher')`: covers the watcher's behavior:
  - An undeclared `[Vue warn]` makes `finish()` throw `Unexpected Vue warning: <message>`.
  - Warnings arriving through `console.error` are caught as well.
  - Messages without the Vue prefix are ignored, including `[intlify]` text, errors with extra arguments, and non-string values.
  - `watcher.expect()` accepts a declared warning, by substring or by regular expression (the test uses `'deprecated'` and `/Extraneous/`).
  - A declaration that never fires makes `finish()` throw `Declared Vue warning never fired: <pattern>`.
  - Calls still reach the wrapped console, so output is still printed.
  - `finish()` restores the original `warn` and `error`.
  - `start()` resets state, so a warning from a previous test is not carried over.
- `describe('expectWarning')`: checks that the exported `expectWarning` declares a warning on the watcher the setup file runs. It then logs a matching warning through the real `console.warn`, so the setup file's `afterEach` must accept it.

## Relationships
- Imports `createWarningWatcher` and `expectWarning` from `tests/support/unit/expect-warning.ts`, the only module under test.
- The `expectWarning` test depends on that module's watcher being the one the global setup file starts and finishes around each test. The setup file itself is not visible here.

## Notes
- The `expectWarning` test deliberately uses the real `console.warn`, with an `eslint-disable-next-line no-console` comment explaining why.
- Nothing in the file asserts that this last case passes. The outcome is checked by the setup file's `afterEach`, which would fail the test if the warning were not accepted.

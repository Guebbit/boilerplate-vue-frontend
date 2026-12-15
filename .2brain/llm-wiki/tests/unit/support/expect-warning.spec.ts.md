---
source: tests/unit/support/expect-warning.spec.ts
source_sha256: 5f2fd7e056338f5d1d16d6985a10cb3768a0366432ca29bf06483bb343aa72bb
context_sha256: 4a4977a671f3780cddee406dfefea1ce51c8cfd1be13027d93a711e09b0c2de9
generated_at: 2026-12-14T12:41:48.366227+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/support/expect-warning.spec.ts

## Purpose
Unit tests for the Vue-warning watcher in `tests/support/unit/expect-warning.ts`. The watcher fails a test on any undeclared `[Vue warn]`. Each case drives a watcher against a fake console, not the real one that the setup file already watches. A failure here therefore points at the watcher itself and not at a leak from the harness.

## Key elements
- `watched()`: test helper. It builds a console with spy `warn` and `error` methods, wraps it with `createWarningWatcher`, calls `start()`, and returns `{ target, original, watcher }`.
- `describe('createWarningWatcher')`: covers these behaviors:
  - An undeclared `[Vue warn]` makes `finish()` throw `Unexpected Vue warning: <message>`.
  - Warnings that arrive through `console.error` are caught too.
  - Messages without the Vue prefix are ignored. The tests use `[intlify]` text, an app-logger-style error with an `Error` argument, and a non-string argument.
  - `watcher.expect()` declares a warning by substring or by pattern (a regular-expression literal).
  - A declared warning that never fires makes `finish()` throw `Declared Vue warning never fired: <pattern>`.
  - The wrapped console still passes calls through to the original methods.
  - `finish()` restores the original `warn` and `error`.
  - `start()` resets state, so a warning from a previous test is not carried over.
- `describe('expectWarning')`: calls the exported `expectWarning` and then triggers a real `console.warn('[Vue warn]: made on purpose')`. This checks that the setup file's `afterEach` watcher accepts the declared warning.

## Relationships
- Imports `createWarningWatcher` and `expectWarning` from `tests/support/unit/expect-warning.ts`, the only module under test.
- `expectWarning` is checked against the watcher that the setup file installs. That setup file is not shown here.

## Notes
- The `expectWarning` test uses the real `console.warn` on purpose. It carries an `eslint-disable-next-line no-console` comment for this.
- That test has no assertion after the real `console.warn`. Success depends on the setup file's `afterEach` not failing.

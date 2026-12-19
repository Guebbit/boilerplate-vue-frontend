---
source: tests/unit/scripts/audit/test-candidates.spec.ts
generated_at: 2026-12-19T04:44:59.140106+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the ESLint flat config at `scripts/audit/test-honesty/eslint.candidates.config.ts`. That config flags tests whose assertions are all weak, which the lint gate otherwise doesn't catch. The spec lints small test-file snippets with the config and checks which ones get flagged.

## Key elements
- `linter`: an ESLint `Linter` created with `configType: 'flat'`.
- `weakOnlyTests(code)`: runs `linter.verify` on a snippet with the audit config, using the virtual filename `sample.spec.ts`. That name is only passed to ESLint as the file being linted, and no such file exists on disk. It returns the number of messages with severity `1` (warnings), which counts as the number of weak-only tests.
- Three `it.each` groups:
  - **Real assertion present:** expects 0 warnings. Examples are `toBeDefined()` next to `toBe(1)`, `rejects.toThrow('boom')`, and `exists()` next to `text()` compared with `toBe('Total 12')`.
  - **Only weak assertions:** expects 1 warning. Examples are a lone `toBeDefined()`, `not.toThrow()` in a `test(...)` call, `resolves.toBeTruthy()`, and `toMatchSnapshot()`.
  - **Only `exists()` assertions:** expects 1 warning. Examples are `wrapper.exists()` with `toBe(true)`, or several `exists()` checks with `toBe(true)` and `toBeTruthy()`.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and uses it as the only config under test. The spec checks the config's behavior and does not reference the config's internals.

## Notes
- Candidates are reported at warning severity (`1`). Any other severity would not be counted.
- Each snippet holds a single test, so a result of 1 means "this test is a candidate".
- Both `it` and `test` call forms are exercised, but only in the weak-only group.
- One snippet with a `.find('.a').text()` chain and `toContain('x')` counts as a real assertion, not a weak one.

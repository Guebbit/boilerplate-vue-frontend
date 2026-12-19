---
source: tests/unit/scripts/audit/test-candidates.spec.ts
source_sha256: 7aa044d882834a7ff2e1f87a7d41b7881ceee27adf1ffabf1cde39150c6a8b1e
context_sha256: 5cfa1b7de4446186375099714ca9e1b3af14e9ed48449322b53b54f352950a6f
generated_at: 2026-12-19T06:43:06.722981+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the ESLint flat config in `scripts/audit/test-honesty/eslint.candidates.config.ts`. That config flags tests whose assertions are all "weak", the one case the lint gate otherwise misses. This spec lints small inline test snippets with the config and checks which ones get flagged.

## Key elements
- `linter`: an ESLint `Linter` created with `configType: 'flat'`.
- `weakOnlyTests(code)`: lints a snippet under a dummy spec filename using the candidates config. It returns the number of messages with severity `1` (warnings), which is the count of weak-only tests.
- Three `it.each` tables inside `describe('test-honesty candidates config')`:
  - **Not flagged (expects 0):** tests that mix a weak assertion with a real one. Examples are `toBeDefined` plus `toBe(1)`, `rejects.toThrow` plus `rejects.toEqual`, `exists()` plus a `text()` check, and a single `.text()` `toContain`.
  - **Flagged (expects 1):** tests whose only assertion is weak. Examples are `toBeDefined`, `not.toThrow`, `resolves.toBeTruthy`, and `toMatchSnapshot`. One case uses `test(...)` instead of `it(...)`.
  - **Flagged (expects 1):** tests whose only assertions read `exists()`, checked with `toBe(true)` or `toBeTruthy()`, including `find(...).exists()`.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and passes it to the ESLint linter's verify call. This is the only code under test.

## Notes
- Candidates are counted as severity-1 messages only, so the config is expected to report them as warnings.
- Every snippet is a single `it`/`test` call, so a count of 1 means that test was flagged.

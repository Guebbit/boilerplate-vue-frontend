---
source: tests/unit/scripts/audit/test-candidates.spec.ts
generated_at: 2026-12-14T09:14:44.645920+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the ESLint flat config in `scripts/audit/test-honesty/eslint.candidates.config.ts`. That config flags test cases whose assertions are all weak, a cut the audit's lint gate does not otherwise make. The spec lints small inline test snippets with the real config and checks how many warnings each produces.

## Key elements
- `linter`: an ESLint `Linter` created with `configType: 'flat'`.
- `weakOnlyTests(code)`: lints the snippet with the candidates config, using a fixed placeholder filename ending in `.spec.ts`. It returns the number of messages with severity `1` (warning), which is the count of weak-only tests.
- Test group "leaves a test with a real assertion alone": snippets that mix a weak assertion with a real one (`toBe(1)`, `rejects.toThrow('boom')`, `text()` compared to a value, `toContain`). Each expects 0 warnings.
- Test group "lists a test whose only assertion is weak": snippets with only `toBeDefined`, `not.toThrow`, `resolves.toBeTruthy`, or `toMatchSnapshot`. Each expects exactly 1 warning. Both `it` and `test` are covered.
- Test group "lists a test whose only assertions read exists()": snippets where every assertion is an `exists()` check, including one with `.find(...).exists()` plus `exists()` with `toBeTruthy`. Each expects exactly 1 warning.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and uses it as the config passed to the linter. That config is the only code under test.

## Notes
- Only warning-level messages (severity 1) are counted. Errors, such as parse errors, are ignored.
- `exists()` assertions with `toBe(true)` are treated as weak, but a test that also has a non-`exists()` assertion such as `text()` is not flagged.
